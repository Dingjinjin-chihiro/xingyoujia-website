(function () {
  var input = document.getElementById('sq');
  var out = document.getElementById('search-results');
  var summary = document.getElementById('search-summary');
  if (!out || !window.SITE_INDEX) return;
  var params = new URLSearchParams(window.location.search);
  var q = (params.get('q') || '').trim();
  if (input) input.value = q;

  function run(term) {
    term = term.trim().toLowerCase();
    out.innerHTML = '';
    if (!term) {
      summary.textContent = 'Type a part name, a process or a topic — for example "knurled", "6061", "stamping" or "ISO9001".';
      return;
    }
    var words = term.split(/\s+/);
    var hits = window.SITE_INDEX.filter(function (item) {
      var hay = (item.t + ' ' + item.c + ' ' + item.x).toLowerCase();
      return words.every(function (w) { return hay.indexOf(w) !== -1; });
    }).slice(0, 40);
    summary.textContent = hits.length + ' result' + (hits.length === 1 ? '' : 's') + ' for "' + term + '"';
    if (!hits.length) {
      summary.textContent = 'No results for "' + term + '". Try a shorter word, or send us the drawing directly.';
      return;
    }
    hits.forEach(function (h) {
      var a = document.createElement('a');
      a.className = 'search-result';
      a.href = h.u;
      a.innerHTML = '<span class="search-result__cat"></span><span class="search-result__title"></span><span class="search-result__excerpt"></span>';
      a.querySelector('.search-result__cat').textContent = h.c;
      a.querySelector('.search-result__title').textContent = h.t;
      a.querySelector('.search-result__excerpt').textContent = h.x.slice(0, 170);
      out.appendChild(a);
    });
  }
  run(q);
  if (input) {
    input.addEventListener('input', function () { run(input.value); });
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); run(input.value); history.replaceState(null, '', 'search.html?q=' + encodeURIComponent(input.value)); } });
  }
})();
