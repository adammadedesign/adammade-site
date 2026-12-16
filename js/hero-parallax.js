/* Homepage hero parallax.
   Replaces three Webflow interactions that all moved the same layers at once
   (scroll parallax, mouse parallax, and a second scroll move on the wrapper).
   They overwrote each other's transforms every frame, which made it jumpy.
   This version combines scroll and mouse into one smoothed transform per layer. */
(function () {
  var box = document.querySelector('.homepage-parallax');
  if (!box) return;
  var island = box.querySelector('.forground-homepage');   // the illustration
  var dots = box.querySelector('.midground-homepage');     // floating particles
  if (!island || !dots) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var usesMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var target = { s: 0, x: 0, y: 0 }, cur = { s: 0, x: 0, y: 0 };
  var running = false, visible = true, last = 0;

  function readScroll() {
    var r = box.getBoundingClientRect(), vh = window.innerHeight;
    // -1 when the box is entering at the bottom, +1 when it leaves at the top
    var p = (vh - r.top) / (vh + r.height);
    target.s = Math.max(0, Math.min(1, p)) * 2 - 1;
  }

  function frame(now) {
    var dt = Math.min(64, now - (last || now)) / 1000; last = now;
    var k = 1 - Math.pow(0.0015, dt);                 // same feel at 60 or 120 Hz
    cur.s += (target.s - cur.s) * k;
    cur.x += (target.x - cur.x) * k;
    cur.y += (target.y - cur.y) * k;

    var amp = box.offsetHeight * 0.05;                // movement scales with the image
    island.style.transform = 'translate3d(' + (cur.x * amp * 0.25).toFixed(2) + 'px,' +
      (cur.s * -amp + cur.y * amp * 0.25).toFixed(2) + 'px,0)';
    dots.style.transform = 'translate3d(' + (cur.x * amp * 0.6).toFixed(2) + 'px,' +
      (cur.s * -amp * 1.8 + cur.y * amp * 0.6).toFixed(2) + 'px,0)';

    var settled = Math.abs(target.s - cur.s) < 0.0005 &&
      Math.abs(target.x - cur.x) < 0.0005 && Math.abs(target.y - cur.y) < 0.0005;
    if (settled || !visible) { running = false; last = 0; return; }
    requestAnimationFrame(frame);
  }

  function kick() {
    if (!running && visible) { running = true; requestAnimationFrame(frame); }
  }

  window.addEventListener('scroll', function () { readScroll(); kick(); }, { passive: true });
  window.addEventListener('resize', function () { readScroll(); kick(); });
  if (usesMouse) {
    window.addEventListener('mousemove', function (e) {
      target.x = e.clientX / window.innerWidth * 2 - 1;    // -1 .. 1
      target.y = e.clientY / window.innerHeight * 2 - 1;
      kick();
    }, { passive: true });
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) { readScroll(); kick(); }
    }).observe(box);
  }

  readScroll(); cur.s = target.s; kick();
})();
