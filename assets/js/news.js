(function () {
  var grid = document.getElementById('blog-grid');
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.card-blog'));
  var more = document.getElementById('blog-more');
  var empty = document.getElementById('blog-empty');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('#blog-tabs .tab'));
  var PAGE = 12;
  var shown = PAGE;
  var cat = 'all';
  var params = new URLSearchParams(window.location.search);
  if (params.get('cat')) cat = params.get('cat');

  function apply(reset) {
    if (reset) shown = PAGE;
    var visible = 0;
    cards.forEach(function (card) {
      var ok = cat === 'all' || card.getAttribute('data-cat').split(' ').indexOf(cat) !== -1;
      if (!ok) { card.hidden = true; return; }
      visible++;
      card.hidden = visible > shown;
    });
    if (more) more.hidden = visible <= shown;
    if (empty) empty.hidden = visible > 0;
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-cat') === cat;
      tab.classList.toggle('is-active', on);
      if (on) tab.setAttribute('aria-current', 'page'); else tab.removeAttribute('aria-current');
    });
  }

  if (more) more.addEventListener('click', function () { shown += PAGE; apply(false); });
  apply(true);
})();
