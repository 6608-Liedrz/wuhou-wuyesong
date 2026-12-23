/* 往下捲＝往左走。沒有這支程式時，頁面仍是一張可以橫向捲動的長紙。 */
(() => {
  const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const stage = $('#stage'), track = $('#track'), scroll = $('.scroll'), sun = $('.sun'), dark = $('.dark');
  const cv = $('#bridge'), cx = cv.getContext('2d'), still = $('#still');
  const scenes = $$('.s'), links = $$('.bar a'), cabinet = $('.cabinet');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

  let W, H, TW, max, info = [], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let p = 0, load = 0, wob = 0, vel = 0, lastY = 0, stride = 0, cw, ch, chapters = [];

  /* ---------- 量尺寸 ---------- */
  function measure() {
    const keep = max ? scrollY / max : null, had = W;
    W = stage.clientWidth; H = stage.clientHeight; TW = track.offsetWidth; max = Math.max(1, TW - W);
    scroll.style.height = max + H + 'px';
    if (keep !== null && had !== W) scrollTo(0, keep * max);
    info = scenes.map(s => {
      const right = TW - s.offsetLeft - s.offsetWidth;            // 從長卷右端算起
      const [o, x, y] = (s.dataset.sun || '0,.4,.12').split(',').map(Number);
      return { el: s, right, mid: right + s.offsetWidth / 2, c: rgb(s.dataset.paper), sun: [o, x, y] };
    });
    chapters = links.map(a => ({ a, at: target(a.hash) / max }));
    // 章節標在真正的位置上；窄螢幕太擠時才往兩側讓開
    const half = links.map(a => a.offsetWidth / 2), pos = chapters.map(c => toBar(c.at) * W);
    for (let n = 1; n < pos.length; n++) pos[n] = Math.max(pos[n], pos[n - 1] + half[n - 1] + half[n]);
    pos[0] = Math.max(half[0], pos[0]);
    for (let n = pos.length - 1, edge = W; n >= 0; n--) { pos[n] = Math.min(pos[n], edge - half[n]); edge = pos[n] - half[n]; }
    chapters.forEach((c, n) => { c.x = pos[n]; });
    chapters.forEach((c, n) => c.a.parentNode.style.setProperty('--at', pos[n] + 'px'));
    const d = Math.min(2, devicePixelRatio || 1);
    cw = cv.clientWidth; ch = cv.clientHeight; cv.width = cw * d; cv.height = ch * d; cx.setTransform(d, 0, 0, d, 0, 0);
    paint(); kick();
  }
  const MARGIN = () => clamp(W * .05, 26, 90) / W;
  const toBar = q => mix(MARGIN() * 1.35, 1 - MARGIN() * 1.35, q);  // 進度 → 橋上位置（右起）
  function target(hash) {
    const s = document.getElementById(hash.slice(1));
    return clamp(TW - s.offsetLeft - s.offsetWidth - (hash === '#cover' ? 0 : W * .04), 0, max);
  }

  /* ---------- 長卷、紙色、太陽 ---------- */
  function paint() {
    const y = clamp(scrollY, 0, max); p = y / max;
    track.style.transform = `translate3d(${y}px,0,0)`;
    const eye = y + W * .5; let i = 0;
    while (i < info.length - 2 && info[i + 1].mid < eye) i++;
    const a = info[i], b = info[i + 1], t = smooth(clamp((eye - a.mid) / (b.mid - a.mid)));
    const c = a.c.map((v, n) => Math.round(mix(v, b.c[n], t))), css = `rgb(${c})`;
    stage.style.background = css;
    const [o, sx, sy] = a.sun.map((v, n) => mix(v, b.sun[n], t));
    sun.style.opacity = o; sun.style.transform = `translate(${sx * W}px,${sy * H}px) translate(-50%,-50%)`;
    // 調光器：木櫃經過畫面中央時，房間先暗下、再亮起
    const r = cabinet.getBoundingClientRect(), z = clamp((r.left + r.width / 2) / W * 1.1 - .05);
    const dim = r.right < 0 || r.left > W ? 0 : Math.sin(Math.PI * clamp((z - .16) * 1.7));
    dark.style.opacity = dim * .3; cabinet.style.setProperty('--lamp', 1 - dim * .85);
    let cur = -1; chapters.forEach((k, n) => { if (y + W * .3 >= k.at * max) cur = n; });
    chapters.forEach((k, n) => n === cur ? k.a.setAttribute('aria-current', 'true') : k.a.removeAttribute('aria-current'));
  }

  /* ---------- 吊橋 ---------- */
  const people = ['walk1', 'walk2'].map(n => { const i = new Image(); i.src = `art/${n}.webp`; i.onload = () => kick(); return i; });
  const nextDay = () => chapters[4] ? chapters[4].at : 1;
  function bridge(time) {
    cx.clearRect(0, 0, cw, ch);
    const m = MARGIN() * cw, L = m, R = cw - m, span = R - L, top = ch * .14, base = ch * .74;
    const me = cw - toBar(p) * cw, sagMax = ch * .07;
    const u = x => (x - L) / span;
    const sway = x => calm ? 0 : Math.sin(u(x) * 9 + time / 260) * wob * Math.sin(Math.PI * clamp(u(x)));
    // 走到哪裡，橋面就沉到哪裡
    const deck = x => {
      const s = clamp(u(x)), w = clamp(u(me), .02, .98), f = s < w ? s / w : (1 - s) / (1 - w);
      return base + sagMax * .35 * Math.sin(Math.PI * s) + sagMax * Math.sin(Math.PI / 2 * f) * Math.sin(Math.PI * w) + sway(x);
    };
    const cable = x => { const s = u(x) * 2 - 1; return mix(ch * .6, top, s * s) + sway(x) * .6 + (deck(x) - base) * .35; };
    const curve = (f, a, b) => { cx.beginPath(); for (let x = a; x <= b; x += 6) x === a ? cx.moveTo(x, f(x)) : cx.lineTo(x, f(x)); cx.lineTo(b, f(b)); cx.stroke(); };
    cx.lineCap = 'round';
    // 還沒鋪到的地方只有繩索
    cx.strokeStyle = '#6d665c'; cx.lineWidth = 1.2; curve(deck, L, R);
    // 已經走過的一段才有橘色主索與吊索
    const front = Math.max(L, me - 34);
    cx.strokeStyle = '#c8502c'; cx.lineWidth = 2.2; curve(cable, front, R);
    cx.lineWidth = 1; const gap = clamp(span / 52, 11, 22);
    for (let x = R - gap; x > front; x -= gap) { cx.beginPath(); cx.moveTo(x, cable(x)); cx.lineTo(x, deck(x)); cx.stroke(); }
    // 橋板
    const pw = gap / 2;
    for (let x = R - pw; x > front - pw; x -= pw) {
      const y = deck(x + pw / 2); cx.fillStyle = Math.round((R - x) / pw) % 3 ? '#8d5f3b' : '#a5734a';
      cx.fillRect(x + .8, y - 1.5, pw - 1.6, 5);
    }
    // 磚瓦順著繩索從對岸滑過來
    if (front > L + 30) for (let n = 0, m = Math.min(3, Math.ceil((front - L) / 70)); n < m; n++) {
      const q = ((p * 14 + n / m) % 1), x = mix(L + 8, front - 12, q), y = deck(x);
      cx.globalAlpha = Math.sin(Math.PI * clamp(q * 1.02)) ** .5 || 0;
      cx.strokeStyle = '#6d665c'; cx.beginPath(); cx.moveTo(x, y); cx.lineTo(x, y + 3); cx.stroke();
      cx.fillStyle = '#b8452c'; cx.fillRect(x - 6, y + 3, 12, 6); cx.globalAlpha = 1;
    }
    // 兩岸的石塔
    for (const x of [L, R]) {
      cx.fillStyle = '#a7a294'; cx.strokeStyle = '#5d574d'; cx.lineWidth = 1.2;
      const w = clamp(cw * .012, 9, 15), b = ch * .93;
      cx.beginPath(); cx.moveTo(x - w * .7, top - 3); cx.lineTo(x + w * .7, top - 3); cx.lineTo(x + w, b); cx.lineTo(x - w, b); cx.closePath(); cx.fill(); cx.stroke();
      for (let n = 1; n < 5; n++) { const y = mix(top, b, n / 5); cx.globalAlpha = .4; cx.beginPath(); cx.moveTo(x - w * .8, y); cx.lineTo(x + w * .8, y); cx.stroke(); cx.globalAlpha = 1; }
    }
    // 六個章節：走過的圓點染成吊橋的橘紅色
    chapters.forEach(c => {
      const x = cw - c.x; cx.beginPath(); cx.arc(x, deck(x) + 1, clamp(ch * .055, 4.5, 6), 0, 7);
      cx.fillStyle = x > front ? '#c8502c' : '#f6efdc'; cx.strokeStyle = '#5d574d'; cx.lineWidth = 1.3; cx.fill(); cx.stroke();
    });
    // 人
    const im = people[p < nextDay() - .01 ? 0 : 1];
    if (im.complete && im.naturalWidth) {
      const h = ch * .54, w = h * im.naturalWidth / im.naturalHeight, bob = calm ? 0 : Math.abs(Math.sin(stride)) * Math.min(2.5, vel * .3);
      cx.save(); cx.translate(me, deck(me) + 1 - bob); cx.rotate(calm ? 0 : Math.sin(stride) * Math.min(.03, vel * .003)); cx.drawImage(im, -w / 2, -h, w, h); cx.restore();
    }
  }

  /* 只有在捲動或橋還在晃時才重畫 */
  let raf = 0;
  function tick(t) {
    raf = 0; const d = Math.abs(scrollY - lastY); lastY = scrollY;
    vel = mix(vel, Math.min(60, d), .2); stride += Math.min(.35, d * .012);
    wob = mix(wob, Math.min(4, vel * .25), .08);
    bridge(t);
    if (!calm && (wob > .05 || vel > .05)) kick();
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }

  /* ---------- 操作 ---------- */
  addEventListener('scroll', () => { paint(); kick(); }, { passive: true });
  const go = (y, soft = true) => scrollTo({ top: y, behavior: soft && !calm ? 'smooth' : 'instant' });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault(); go(target(a.hash)); try { history.replaceState(null, '', a.hash); } catch {}
  });
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); scrollBy({ top: (e.key === 'ArrowLeft' ? 1 : -1) * W * .3, behavior: calm ? 'instant' : 'smooth' }); }
  });
  stage.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); scrollBy(0, -e.deltaX); } }, { passive: false });

  // 拖橋上的人
  const toP = e => { const m = MARGIN() * 1.35; return clamp(((cw - e.clientX) / cw - m) / (1 - 2 * m)); };
  const near = e => chapters.find(c => Math.abs(cw - c.x - e.clientX) < 20);   // 點到圓點就走到那一章
  cv.addEventListener('pointerdown', e => { const c = near(e); cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); go((c ? c.at : toP(e)) * max, true); });
  cv.addEventListener('pointermove', e => { const c = near(e); cv.title = c ? c.a.title : ''; cv.style.cursor = c ? 'pointer' : ''; });
  cv.addEventListener('pointermove', e => { if (cv.classList.contains('drag') && (e.buttons || e.pointerType === 'touch')) go(toP(e) * max, false); });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => cv.classList.remove('drag')));
  // 手指橫滑長卷
  let sx = null, glide = 0;
  track.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; sx = e.clientX; glide = 0; });
  track.addEventListener('pointermove', e => { if (sx === null) return; glide = e.clientX - sx; sx = e.clientX; scrollBy({ top: glide, behavior: 'instant' }); });
  const lift = () => { if (sx === null) return; sx = null; (function g() { if (Math.abs(glide) < .6 || sx !== null) return; scrollBy({ top: glide, behavior: 'instant' }); glide *= .94; requestAnimationFrame(g); })(); };
  track.addEventListener('pointerup', lift); track.addEventListener('pointercancel', () => { sx = null; });

  function setCalm(v) { calm = v; root.classList.toggle('calm', v); still.title = v ? '讓畫面動起來' : '讓畫面靜止'; still.setAttribute('aria-label', still.title); kick(); }
  still.addEventListener('click', () => setCalm(!calm));

  /* 文字進到畫面才寫出來；插圖只在看得見時動 */
  const write = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); write.unobserve(e.target); } }), { rootMargin: '0px 0px 0px -7%' });
  $$('.l').forEach(l => write.observe(l));
  const move = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting || !e.target.matches('.valley')) e.target.classList.toggle('in', e.isIntersecting); }), { rootMargin: '0px 0px 0px -22%' });
  $$('.f').forEach(f => move.observe(f));

  if (calm) setCalm(true);
  measure();
  new ResizeObserver(measure).observe(track); addEventListener('resize', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  if (location.hash && document.getElementById(location.hash.slice(1))) requestAnimationFrame(() => go(target(location.hash), false));
})();
