(function () {
  "use strict";
  // ---- mobile drawer
  var drawer = document.getElementById("drawer");
  var burger = document.querySelector(".burger");
  function openDrawer(o) {
    if (!drawer || !burger) return;
    drawer.hidden = !o;
    drawer.classList.toggle("is-open", o);
    burger.setAttribute("aria-expanded", o ? "true" : "false");
    document.body.style.overflow = o ? "hidden" : "";
  }
  if (burger) burger.addEventListener("click", function () { openDrawer(drawer.hidden); });
  document.querySelectorAll("[data-drawer-close]").forEach(function (el) {
    el.addEventListener("click", function () { openDrawer(false); });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") openDrawer(false); });

  // ---- language menu
  var lang = document.querySelector(".lang");
  if (lang) {
    var lb = lang.querySelector(".lang__btn");
    lb.addEventListener("click", function (e) {
      e.stopPropagation();
      var open = lang.classList.toggle("is-open");
      lb.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function () {
      lang.classList.remove("is-open");
      lb.setAttribute("aria-expanded", "false");
    });
  }

  // ---- hero slider
  var slides = document.querySelectorAll(".hero__slide");
  var dots = document.querySelectorAll(".hero__dot");
  if (slides.length > 1) {
    var idx = 0, timer = null;
    var go = function (n) {
      idx = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle("is-active", i === idx); });
      dots.forEach(function (d, i) { d.classList.toggle("is-active", i === idx); });
    };
    var play = function () {
      clearInterval(timer);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = setInterval(function () { go(idx + 1); }, 6000);
    };
    dots.forEach(function (d, i) { d.addEventListener("click", function () { go(i); play(); }); });
    go(0); play();
  }

  // ---- product filter (tabs + query string); re-runnable after a soft navigation
  function initProductFilter() {
    var grid = document.querySelector("[data-product-grid]");
    if (!grid || grid.hasAttribute("data-filter-bound")) return;
    grid.setAttribute("data-filter-bound", "1");
    var tabs = document.querySelectorAll("[data-product-tabs] .tab");
    var empty = document.querySelector("[data-filter-empty]");
    var params = new URLSearchParams(location.search);
    var current = params.get("cat") || "";
    var query = (params.get("q") || "").toLowerCase().trim();
    // labels carry a hard-coded count; recompute it from the grid so a tab never
    // promises a number the page does not show
    tabs.forEach(function (t) {
      var cat = t.getAttribute("data-cat") || "";
      var n = 0;
      grid.querySelectorAll(".card-product").forEach(function (c) {
        if (!cat || (c.getAttribute("data-cat") || "").split("|").indexOf(cat) > -1) n++;
      });
      t.textContent = t.textContent.replace(/[（(]\s*\d+\s*[）)]/, "(" + n + ")");
    });
    var apply = function (cat, q, animate) {
      var shown = 0;
      grid.querySelectorAll(".card-product").forEach(function (c) {
        var okCat = !cat || (c.getAttribute("data-cat") || "").split("|").indexOf(decodeURIComponent(cat)) > -1;
        var okQ = !q || (c.getAttribute("data-name") || "").indexOf(q) > -1;
        var ok = okCat && okQ;
        c.classList.toggle("is-hidden", !ok);
        if (ok) shown++;
      });
      tabs.forEach(function (t) {
        t.classList.toggle("is-active", (t.getAttribute("data-cat") || "") === (cat || ""));
      });
      if (empty) empty.hidden = shown !== 0;
      if (animate && window.__xyjReplayReveal) window.__xyjReplayReveal(grid);
    };
    tabs.forEach(function (t) {
      t.addEventListener("click", function (e) {
        e.preventDefault();
        var cat = t.getAttribute("data-cat") || "";
        var url = cat ? "?cat=" + cat : location.pathname;
        history.replaceState(null, "", url);
        apply(cat, query, true);
      });
    });
    if (current || query) apply(current, query);
  }
  initProductFilter();
  window.__xyjInitProductFilter = initProductFilter;

  // ---- blog categories + "load more" (same document, no reload)
  // Re-runnable: the soft navigator calls it again after swapping <main>.
  function initBlogFilter() {
    var grid = document.querySelector("[data-blog-grid]");
    var more = document.getElementById("blog-more");
    if (!grid || grid.hasAttribute("data-filter-bound")) return;
    grid.setAttribute("data-filter-bound", "1");
    var PAGE = 24;
    // only pages that ship a "load more" button paginate; the Chinese list shows all
    var paged = !!more;
    var tabs = document.querySelectorAll("[data-blog-tabs] .tab");
    var empty = document.getElementById("blog-empty");
    var cards = Array.prototype.slice.call(grid.querySelectorAll(".card-blog[data-cat]"));
    var has = function (card, cat) {
      if (!cat) return true;
      var list = " " + (card.getAttribute("data-cat") || "").replace(/\|/g, " ") + " ";
      return list.indexOf(" " + cat + " ") > -1;
    };
    var params = new URLSearchParams(location.search);
    var cat = decodeURIComponent(params.get("cat") || "");
    if (cat === "all") cat = "";
    // On the English list every article carries "knowledge", so an old ?cat=knowledge
    // link means "everything"; on the Chinese list it is a real subset (32 of 37).
    else if (cat === "knowledge" && cards.every(function (c) { return has(c, "knowledge"); })) cat = "";
    var limit = PAGE;
    var apply = function (animate) {
      var matched = 0, shown = 0;
      cards.forEach(function (c) {
        if (!has(c, cat)) { c.classList.add("is-hidden"); return; }
        matched++;
        var ok = !paged || matched <= limit;
        c.classList.toggle("is-hidden", !ok);
        if (ok) shown++;
      });
      tabs.forEach(function (t) {
        var on = (t.getAttribute("data-cat") || "all") === (cat || "all");
        t.classList.toggle("is-active", on);
        if (on) t.setAttribute("aria-current", "page");
        else t.removeAttribute("aria-current");
      });
      if (empty) empty.hidden = matched !== 0;
      if (more) more.hidden = !paged || matched <= limit;
      if (animate && window.__xyjReplayReveal) window.__xyjReplayReveal(grid);
    };
    // labels carry a hard-coded count; recompute from the grid so a tab never
    // promises a number the page does not show
    tabs.forEach(function (t) {
      var c = t.getAttribute("data-cat") || "";
      var n = c && c !== "all" ? cards.filter(function (x) { return has(x, c); }).length : cards.length;
      t.textContent = t.textContent.replace(/[（(]\s*\d+\s*[）)]/, "(" + n + ")");
    });
    tabs.forEach(function (t) {
      t.addEventListener("click", function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        var next = t.getAttribute("data-cat") || "";
        if (next === "all") next = "";
        cat = next;
        limit = PAGE;
        history.replaceState(null, "", cat ? "?cat=" + cat : location.pathname);
        apply(true);
      });
    });
    if (more) {
      more.addEventListener("click", function () {
        limit += PAGE;
        apply();
      });
    }
    apply();
  }
  initBlogFilter();
  window.__xyjInitBlogFilter = initBlogFilter;

  // ---- inquiry forms
  var forms = document.querySelectorAll("[data-inquiry-form]");
  forms.forEach(function (form) {
    var status = form.querySelector("[data-form-status], .form-status");
    var M = {
      invalid: form.getAttribute("data-msg-invalid") || "Please complete the highlighted fields with a valid email address.",
      sending: form.getAttribute("data-msg-sending") || "Sending...",
      ok: form.getAttribute("data-msg-ok") || "Thank you — your inquiry is in. An engineer will reply within one working day.",
      fail: form.getAttribute("data-msg-fail") || "We could not send this from the browser.",
      mail: form.getAttribute("data-msg-mail") || ' Please email <a href="mailto:ceolu@xingyoujia.cn">ceolu@xingyoujia.cn</a> or add us on WhatsApp +86 139 2280 5209.',
      net: form.getAttribute("data-msg-net") || 'Network error. Please email <a href="mailto:ceolu@xingyoujia.cn">ceolu@xingyoujia.cn</a> or message WhatsApp +86 139 2280 5209.',
      submit: form.getAttribute("data-msg-submit") || "Submit"
    };
    var setStatus = function (msg, ok) {
      if (!status) return;
      status.textContent = msg;
      status.classList.toggle("is-ok", !!ok);
      status.classList.toggle("is-err", !ok);
    };
    // prefill part name from ?part=
    var part = new URLSearchParams(location.search).get("part");
    if (part) {
      var msg = form.querySelector('[name="message"]');
      if (msg && !msg.value) msg.value = "Interested in: " + part + "\nQuantity per year: ";
      var subject = form.querySelector('[name="part"]');
      if (subject) subject.value = part;
    }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = [];
      form.querySelectorAll("[required]").forEach(function (el) {
        var v = (el.value || "").trim();
        var ok = v.length > 0;
        if (ok && el.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
        el.classList.toggle("has-error", !ok);
        if (!ok) bad.push(el);
      });
      if (bad.length) {
        setStatus(M.invalid, false);
        bad[0].focus();
        return;
      }
      var btn = form.querySelector('button[type="submit"]');
      if (btn) { btn.disabled = true; btn.dataset.label = btn.textContent; btn.textContent = M.sending; }
      fetch(form.getAttribute("action") || "contact.php", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
      }).then(function (r) {
        return r.json().catch(function () { return { ok: r.ok }; });
      }).then(function (data) {
        if (data && data.ok) {
          setStatus(M.ok, true);
          form.reset();
        } else {
          var err = (form.getAttribute("data-msg-fail-raw") && data && data.error) || M.fail;
          setStatus(err, false);
          if (status) status.innerHTML = err + M.mail;
        }
      }).catch(function () {
        setStatus(M.net, false);
        if (status) status.innerHTML = M.net;
      }).finally(function () {
        if (btn) { btn.disabled = false; btn.textContent = btn.dataset.label || M.submit; }
      });
    });
  });

  // ---- back to top (lives outside <main>, so a soft navigation keeps it)
  (function () {
    if (document.querySelector(".to-top") || !document.body) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "to-top";
    var zh = (document.documentElement.lang || "").toLowerCase().indexOf("zh") === 0;
    btn.setAttribute("aria-label", zh ? "\u56de\u5230\u9876\u90e8" : "Back to top");
    btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 19V5"></path><path d="M5 12l7-7 7 7"></path></svg>';
    document.body.appendChild(btn);
    var reduce = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    var sync = function () {
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      btn.classList.toggle("is-visible", y > 600);
    };
    btn.addEventListener("click", function () {
      var smooth = !(reduce && reduce.matches);
      try { window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" }); }
      catch (e) { window.scrollTo(0, 0); }
      var main = document.getElementById("main");
      var target = main && main.querySelector("h1");
      if (target) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        try { target.focus({ preventScroll: true }); } catch (e2) {}
      }
    });
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  })();
})();
