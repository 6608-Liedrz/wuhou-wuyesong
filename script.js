// 圖片：先找 .png，找不到換 .jpg，都沒有就顯示佔位框
document.querySelectorAll('.frame img').forEach(function (img) {
  var frame = img.parentElement;
  function done() { frame.classList.add('loaded'); frame.classList.remove('missing'); }
  function fail() {
    var alt = img.getAttribute('data-alt-src');
    if (alt) { img.removeAttribute('data-alt-src'); img.src = alt; }
    else { frame.classList.add('missing'); }
  }
  img.addEventListener('load', done);
  img.addEventListener('error', fail);
  if (img.complete) { img.naturalWidth ? done() : fail(); }
});

// 捲動時淡入
var items = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -12% 0px' });
  items.forEach(function (el) { io.observe(el); });
} else {
  items.forEach(function (el) { el.classList.add('in'); });
}

// 頂端閱讀進度條
var bar = document.querySelector('.progress span');
function onScroll() {
  var h = document.documentElement;
  var max = h.scrollHeight - h.clientHeight;
  bar.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + '%';
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
