/* Xingyoujia — motion layer.
   Progressive enhancement only: with JS off, or with a reduced-motion
   preference, every page renders exactly as it did before this file existed.
   What it adds:
     - scroll reveals for section headings and card grids (staggered)
     - a reading-progress line at the very top of the page
     - a shadow on the sticky header once the page starts scrolling
     - a slow parallax drift on inner-page banners
   It re-runs after the soft navigator (soft-nav.js) swaps <main>, via
   window.__xyjInitMotion. */
(function () {
  "use strict";
  var doc = document;
  var root = doc.documentElement;
  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (!mq || mq.matches || !doc.body) return;
  if (!window.IntersectionObserver) return;

  root.setAttribute("data-motion", "on");

  // Elements that rise into place the first time they are scrolled to.
  // Kept to blocks (not runs of text) so nothing reflows or blurs while reading.
  var REVEAL = [
    ".section-head",
    ".card-product",
    ".card-blog",
    ".adv-item",
    ".stat",
    ".gallery figure",
    ".cert-grid > *",
    ".logo-strip > *",
    ".app-panel",
    ".form-panel",
    ".side-nav",
    ".contact-list li",
    ".cta-strip .container > *",
    // product pages: the gallery, each spec row and the call-to-action rise
    // together, the way the original site's product module did
    ".product-detail__media",
    ".product-detail__meta .spec-line",
    ".product-detail__actions",
    ".form-note"
  ].join(",");

  var progress = null;
  var bannerImg = null;
  var ticking = false;
  var related = [];
  var tables = [];

  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      var en = entries[i];
      if (!en.isIntersecting) continue;
      show(en.target);
      io.unobserve(en.target);
    }
  }, { rootMargin: "0px 0px -70px 0px", threshold: 0.01 });

  function show(el) {
    if (el.classList.contains("stat")) {
      var num = el.querySelector(".stat__num");
      if (num) countUp(num);
    }
    el.classList.add("is-shown");
    // drop the stagger delay once the reveal is done, so a later hover is instant
    window.setTimeout(function () { el.style.removeProperty("--reveal-delay"); }, 1000);
  }

  function delayFor(el) {
    var p = el.parentElement;
    if (!p) return 0;
    var n = 0;
    for (var i = 0; i < p.children.length; i++) {
      var k = p.children[i];
      if (k === el) break;
      if (k.hasAttribute && k.hasAttribute("data-reveal")) n++;
    }
    return Math.min(n, 4) * 60;
  }

  function tag(scope) {
    if (!scope) return;
    var nodes = scope.querySelectorAll(REVEAL);
    var vh = window.innerHeight || root.clientHeight;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.hasAttribute("data-reveal")) continue;
      el.setAttribute("data-reveal", "");
      // Anything already on screen at this moment stays put: it was painted
      // visible, and hiding it now would just look like a flicker on load.
      var box = el.getBoundingClientRect();
      if (box.top < vh) { el.classList.add("is-shown"); continue; }
      var d = delayFor(el);
      if (d) el.style.setProperty("--reveal-delay", d + "ms");
      // arm the transition only after the element is already hidden
      el.classList.add("is-armed");
      io.observe(el);
    }
  }


  // ---- image fade-in -------------------------------------------------------
  // Only images that are still loading and below the fold at init are hidden,
  // so the first screen never waits for this. Width/height attributes already
  // reserve the space, so nothing shifts: only opacity changes.
  var IMG_SKIP = ".hero, .page-banner, .brand, .logo-strip";

  function revealImage(img) {
    img.classList.add("is-in");
  }

  function watchImage(img) {
    img.classList.add("img-fade");
    img.addEventListener("load", function () { revealImage(img); }, { once: true });
    img.addEventListener("error", function () { revealImage(img); }, { once: true });
    // a cancelled request fires neither event; never leave a hole in the page
    window.setTimeout(function () { revealImage(img); }, 8000);
  }

  function initImages(scope) {
    var imgs = scope.querySelectorAll("img");
    var vh = window.innerHeight || root.clientHeight;
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      if (img.hasAttribute("data-fade-bound")) continue;
      img.setAttribute("data-fade-bound", "1");
      if (img.complete) continue;
      if (img.closest && img.closest(IMG_SKIP)) continue;
      var box = img.getBoundingClientRect();
      if (!box.width || box.top < vh) continue;
      watchImage(img);
    }
  }

  // ---- table edge hint -----------------------------------------------------
  // A table wider than its box scrolls sideways (mostly on phones). A soft
  // inset shadow on the cut edge says "there is more" without covering text.
  function syncTable(el) {
    var max = el.scrollWidth - el.clientWidth;
    var scrolls = max > 2;
    el.classList.toggle("is-xscroll", scrolls);
    if (!scrolls) {
      el.classList.remove("at-start", "at-end");
      return;
    }
    el.classList.toggle("at-start", el.scrollLeft <= 2);
    el.classList.toggle("at-end", el.scrollLeft >= max - 2);
  }

  function initTables(scope) {
    tables = Array.prototype.slice.call(scope.querySelectorAll(".table-scroll"));
    for (var i = 0; i < tables.length; i++) {
      (function (el) {
        if (!el.hasAttribute("data-edge-bound")) {
          el.setAttribute("data-edge-bound", "1");
          el.addEventListener("scroll", function () { syncTable(el); }, { passive: true });
        }
        syncTable(el);
      })(tables[i]);
    }
  }

  // ---- related products: make the phone filmstrip reachable by keyboard ----
  // The horizontal layout is CSS-only at <=640px; the tab stop and the group
  // label are only added when the strip actually overflows, and removed again
  // when the viewport grows back to the 2x2 grid.
  function syncRelated() {
    var narrow = window.matchMedia ? window.matchMedia("(max-width: 640px)").matches : false;
    for (var i = 0; i < related.length; i++) {
      var el = related[i];
      if (!el.isConnected) continue;
      var scrolls = narrow && el.scrollWidth - el.clientWidth > 2;
      if (scrolls) {
        if (el.hasAttribute("tabindex")) continue;
        el.setAttribute("tabindex", "0");
        el.setAttribute("role", "group");
        // the heading that introduces this block: the previous section head, or
        // the last h2 inside the same container as a fallback
        var head = el.previousElementSibling;
        var h = head && head.querySelector ? head.querySelector("h2") : null;
        if (!h && el.parentElement) {
          var all = el.parentElement.querySelectorAll("h2");
          h = all.length ? all[all.length - 1] : null;
        }
        var label = h ? h.textContent.replace(/\s+/g, " ").trim() : "";
        el.setAttribute("aria-label", label || ((root.lang || "").indexOf("zh") === 0 ? "\u76f8\u5173\u4ea7\u54c1" : "Related products"));
      } else if (el.hasAttribute("role")) {
        el.removeAttribute("tabindex");
        el.removeAttribute("role");
        el.removeAttribute("aria-label");
      }
    }
  }

  function initRelated(scope) {
    related = Array.prototype.slice.call(scope.querySelectorAll(".grid-related"));
    syncRelated();
  }

  // ---- stat numbers count up when the band scrolls in ----------------------
  // The final text is wrapped in an inline-block of the final width, so the
  // label and the neighbouring cells never move while the digits change.
  function countUp(el) {
    if (!el || el.hasAttribute("data-counted")) return;
    el.setAttribute("data-counted", "1");
    var span = el.querySelector(".stat__val");
    if (!span) {
      span = doc.createElement("span");
      span.className = "stat__val";
      while (el.firstChild) span.appendChild(el.firstChild);
      el.appendChild(span);
    }
    var node = span.firstChild;
    if (!node || node.nodeType !== 3) return;
    var final = node.nodeValue;
    var m = /^(\d[\d,]*)/.exec(final);
    if (!m) return;
    var target = parseInt(m[1].replace(/,/g, ""), 10);
    if (!(target > 9)) return;
    var width = span.getBoundingClientRect().width;
    if (width) span.style.width = width + "px";
    var year = target > 1900 && target < 2200;
    var start = year ? target - 40 : target >= 1000 ? 1000 : target >= 100 ? 10 : 0;
    var commas = m[1].indexOf(",") > -1;
    var dur = year ? 640 : 1000;
    var t0 = 0;
    var fmt = function (n) {
      var s = String(n);
      return commas ? s.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : s;
    };
    var tick = function (ts) {
      if (!root.hasAttribute("data-motion")) { node.nodeValue = final; return; }
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      node.nodeValue = p < 1 ? fmt(Math.round(start + (target - start) * e)) : final;
      if (p < 1) window.requestAnimationFrame(tick);
    };
    window.requestAnimationFrame(tick);
  }

  // ---- re-play a grid's entrance after a category change ------------------
  // Cards that were already on screen drop back to hidden for one frame, then
  // rise again with a short stagger. Reduced motion never gets here.
  window.__xyjReplayReveal = function (scope) {
    if (!root.hasAttribute("data-motion") || !scope) return;
    var nodes = scope.querySelectorAll("[data-reveal]");
    var n = 0;
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.classList.contains("is-hidden")) continue;
      el.classList.add("is-armed");
      el.style.transition = "none";
      el.classList.remove("is-shown");
      el.style.setProperty("--reveal-delay", Math.min(n, 7) * 45 + "ms");
      // flush the hidden style first, otherwise the browser skips the fade
      void el.offsetWidth;
      el.style.transition = "";
      el.classList.add("is-shown");
      n++;
    }
    window.setTimeout(function () {
      for (var j = 0; j < nodes.length; j++) nodes[j].style.removeProperty("--reveal-delay");
    }, 1400);
  };

  function ensureProgress() {
    if (progress || !doc.body) return;
    progress = doc.createElement("div");
    progress.className = "scroll-progress";
    progress.setAttribute("aria-hidden", "true");
    doc.body.appendChild(progress);
  }

  function frame() {
    var y = window.pageYOffset || root.scrollTop || 0;

    var header = doc.querySelector(".site-header");
    if (header) header.classList.toggle("is-stuck", y > 8);

    var max = root.scrollHeight - window.innerHeight;
    if (progress) {
      var p = max > 60 ? Math.min(1, y / max) : 0;
      progress.style.transform = "scaleX(" + p.toFixed(4) + ")";
      progress.classList.toggle("is-live", max > 60 && y > 4);
    }

    if (bannerImg && bannerImg.parentElement) {
      // measure the untransformed parent, never the moving image itself
      var r = bannerImg.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) {
        var off = Math.min(46, Math.max(0, -r.top * 0.16));
        bannerImg.style.transform = "translate3d(0," + off.toFixed(1) + "px,0) scale(1.05)";
      }
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    (window.requestAnimationFrame || function (f) { window.setTimeout(f, 16); })(function () {
      ticking = false;
      frame();
    });
  }

  function init() {
    var main = doc.getElementById("main") || doc.body;
    bannerImg = main.querySelector(".page-banner > img");
    ensureProgress();
    tag(main);
    initImages(main);
    initTables(main);
    initRelated(main);
    frame();
  }

  window.__xyjInitMotion = init;
  init();

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () {
    onScroll();
    syncRelated();
    for (var i = 0; i < tables.length; i++) syncTable(tables[i]);
  });

  if (mq.addEventListener) {
    mq.addEventListener("change", function () {
      if (mq.matches) root.removeAttribute("data-motion");
      else root.setAttribute("data-motion", "on");
    });
  }
})();
