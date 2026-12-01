(function(){
  var box = document.getElementById("zh-results");
  if (!box || !window.ZH_SEARCH) return;
  var q = (new URLSearchParams(location.search).get("q") || "").trim();
  var input = document.querySelector("[data-zh-search] input[name=q]");
  if (input && q) input.value = q;
  if (!q) { box.innerHTML = '<p class="zh-note">输入关键词开始搜索，例如：旋钮、散热器、铜排、螺丝、车削、冲压。</p>'; return; }
  var terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  var hits = window.ZH_SEARCH.filter(function(e){
    var hay = (e.t + " " + e.d + " " + e.c + " " + e.k).toLowerCase();
    return terms.every(function(t){ return hay.indexOf(t) > -1; });
  });
  document.getElementById("zh-count").textContent = "找到 " + hits.length + " 条与“" + q + "”相关的内容";
  if (!hits.length) { box.innerHTML = '<p class="zh-note">没有匹配结果。试试更短的关键词，或<a href="contact.html">直接联系我们</a>。</p>'; return; }
  box.innerHTML = hits.map(function(e){
    return '<a class="search-hit" href="' + e.u + '"><span class="zh-note">' + e.k + ' · ' + e.c + '</span><h3>' + e.t + '</h3><p>' + e.d + '</p></a>';
  }).join("");
})();