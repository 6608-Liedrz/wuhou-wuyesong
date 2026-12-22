(function () {
  var root = document.documentElement;
  var scenes = [].slice.call(document.querySelectorAll('.scene, .ending'));

  // 把每一行包起來，才能一行一行浮上來；逗號之間再包一層，手機折行時才會折在逗號後面（文字不變）
  scenes.forEach(function (s) {
    var i = 0;
    s.querySelectorAll('.text p').forEach(function (p) {
      p.innerHTML = p.innerHTML.trim().split(/<br\s*\/?>\s*/).map(function (l) {
        return '<span class="line" style="--i:' + Math.min(i++, 8) + '">' + l.replace(/[^，、。？]+[，、。？]*/g, '<span class="bit">$&</span>') + '</span>';
      }).join('');
    });
  });

  if ('IntersectionObserver' in window) {
    // 圖與字分開判斷，長段落才不會還沒捲到就播完
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -14% 0px' });
    var live = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('live', e.isIntersecting); });
    });
    scenes.forEach(function (s) {
      live.observe(s);
      s.querySelectorAll('figure, .text p').forEach(function (el) { seen.observe(el); });
      if (s.id === 'p03') seen.observe(s);
    });
  } else {
    scenes.forEach(function (s) { s.classList.add('in', 'live'); });
  }

  // 太陽沿著一天的軌道走
  var day = document.querySelector('.day'), links = [].slice.call(day.querySelectorAll('a'));
  var stops = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var dark = document.querySelector('.dark'), night0 = document.getElementById('p08'), night1 = document.getElementById('p11');
  var queued = false;
  function update() {
    queued = false;
    var mid = innerHeight / 2, tops = stops.map(function (s) { return s.getBoundingClientRect().top - mid; });
    var n = -1; tops.forEach(function (t, k) { if (t <= 0) n = k; });
    var pos = 0;
    if (n >= stops.length - 1) pos = stops.length - 1;
    else if (n >= 0) pos = n + (-tops[n]) / (tops[n + 1] - tops[n]);
    var f = pos / (stops.length - 1);
    day.style.setProperty('--orb', f * (day.clientHeight - 29) + 'px');
    day.style.setProperty('--orbx', f * (innerWidth - 2) + 'px');
    day.classList.toggle('rest', n < 0);
    links.forEach(function (a, k) { a.classList.toggle('on', k === n); if (k === n) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    root.classList.toggle('night', night0.getBoundingClientRect().top < mid && night1.getBoundingClientRect().top > mid);
    var d = dark.getBoundingClientRect();
    root.classList.toggle('on-dark', d.top < mid + 40 && d.bottom > mid + 200);
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(update); } }
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();

  var still = document.querySelector('.still');
  still.hidden = false;
  still.addEventListener('click', function () {
    var q = root.classList.toggle('quieted');
    still.textContent = q ? '讓畫面動起來' : '讓畫面靜止';
  });
})();
