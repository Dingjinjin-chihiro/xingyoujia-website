/* Soft tab navigation for the product index pages.
   Keeps the page (and the reader's scroll position) in place when switching
   between "All products" and the four product families, instead of doing a
   full document load that jumps back to the top. Links stay real links: with
   JS off, or if the fetch fails, the browser navigates normally. */
(function () {
  "use strict";
  if (!window.fetch || !window.DOMParser || !window.history || !history.pushState) return;

  var cache = Object.create(null);
  var order = [];
  var positions = Object.create(null);
  var token = 0;

  var HEAD_SELECTOR = [
    'meta[name="description"]',
    'meta[name="keywords"]',
    'link[rel="canonical"]',
    'link[rel="alternate"]',
    'meta[property^="og:"]',
    'meta[name^="twitter:"]',
    'script[type="application/ld+json"]'
  ].join(",");

  var status = null;
  function announce(text) {
    if (!status) {
      status = document.createElement("div");
      status.className = "visually-hidden";
      status.setAttribute("aria-live", "polite");
      status.setAttribute("aria-atomic", "true");
      document.body.appendChild(status);
    }
    status.textContent = text;
  }

  function reduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function getDoc(url) {
    if (cache[url]) return Promise.resolve(cache[url]);
    return fetch(url, { credentials: "same-origin" })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.text();
      })
      .then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        if (!doc.querySelector("main#main")) throw new Error("no main");
        cache[url] = doc;
        order.push(url);
        if (order.length > 8) delete cache[order.shift()];
        return doc;
      });
  }

  function syncHead(doc) {
    if (doc.title) document.title = doc.title;
    Array.prototype.forEach.call(document.head.querySelectorAll(HEAD_SELECTOR), function (n) {
      n.parentNode.removeChild(n);
    });
    Array.prototype.forEach.call(doc.head.querySelectorAll(HEAD_SELECTOR), function (n) {
      document.head.appendChild(document.importNode(n, true));
    });
  }

  function render(doc, restoreY, moveFocus) {
    var main = document.getElementById("main");
    var next = doc.querySelector("main#main");
    if (!main || !next) return;

    var frag = document.createDocumentFragment();
    Array.prototype.forEach.call(next.childNodes, function (n) {
      frag.appendChild(document.importNode(n, true));
    });
    if (main.replaceChildren) main.replaceChildren(frag);
    else { while (main.firstChild) main.removeChild(main.firstChild); main.appendChild(frag); }

    syncHead(doc);
    if (typeof restoreY === "number") window.scrollTo(0, restoreY);
    if (window.__xyjInitProductFilter) window.__xyjInitProductFilter();
    if (window.__xyjInitBlogFilter) window.__xyjInitBlogFilter();
    // re-tag the fresh <main> for scroll reveals and re-measure the banner
    if (window.__xyjInitMotion) window.__xyjInitMotion();

    var heading = main.querySelector("h1");
    if (moveFocus && heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
    var heading2 = main.querySelector("h2");
    announce((heading2 || heading || {}).textContent || document.title);
  }

  function commit(doc, restoreY, moveFocus, dir) {
    var apply = function () { render(doc, restoreY, moveFocus); };
    if (document.startViewTransition && !reduced()) {
      // page transitions slide the way the click went: forward pushes the old
      // page left, back pulls the previous one in from the left
      var html = document.documentElement;
      var clear = function () {
        html.removeAttribute("data-navdir");
        html.classList.remove("vt-run");
      };
      html.setAttribute("data-navdir", dir === "back" ? "back" : "fwd");
      html.classList.add("vt-run");
      var t = document.startViewTransition(apply);
      if (t && t.finished && t.finished.then) t.finished.then(clear, clear);
      // a cancelled or stalled transition must never leave the page clipped
      window.setTimeout(clear, 900);
    } else {
      apply();
    }
  }

  function navigate(url, opts) {
    var mine = ++token;
    return getDoc(url).then(function (doc) {
      if (mine !== token) return;
      if (opts.push) {
        positions[location.href] = window.scrollY;
        history.pushState({ soft: 1 }, "", url);
      }
      commit(doc, opts.restoreY, opts.focus, opts.dir);
    }).catch(function () {
      window.location.href = url;
    });
  }

  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var link = e.target.closest ? e.target.closest("a[href]") : null;
    if (!link || !link.closest("[data-soft-nav]")) return;
    if (link.target && link.target !== "_self") return;
    if (link.hasAttribute("download")) return;

    var url;
    try {
      var u = new URL(link.href, location.href);
      if (u.origin !== location.origin) return;
      if (!/\.html?$/.test(u.pathname)) return;
      if (u.pathname === location.pathname && u.search === location.search) return;
      url = u.href;
    } catch (err) { return; }

    e.preventDefault();
    navigate(url, { push: true, focus: e.detail === 0, restoreY: window.scrollY, dir: "fwd" });
  });

  window.addEventListener("popstate", function () {
    var url = location.href;
    var y = typeof positions[url] === "number" ? positions[url] : 0;
    navigate(url, { push: false, focus: false, restoreY: y, dir: "back" });
  });
})();
