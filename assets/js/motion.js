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

  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      var en = entries[i];
      if (!en.isIntersecting) continue;
      show(en.target);
      io.unobserve(en.target);
    }
  }, { rootMargin: "0px 0px -70px 0px", threshold: 0.01 });

  function show(el) {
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
    frame();
  }

  window.__xyjInitMotion = init;
  init();

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  if (mq.addEventListener) {
    mq.addEventListener("change", function () {
      if (mq.matches) root.removeAttribute("data-motion");
      else root.setAttribute("data-motion", "on");
    });
  }
})();
