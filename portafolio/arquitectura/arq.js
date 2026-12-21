(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* menú */
  const drawer = $('#drawer'), overlay = $('#overlay'), openBtn = $('#open');
  const setMenu = on => {
    drawer.classList.toggle('on', on);
    overlay.classList.toggle('on', on);
    drawer.setAttribute('aria-hidden', String(!on));
    openBtn.setAttribute('aria-expanded', String(on));
    document.body.classList.toggle('lock', on);
    if (on) $('#close').focus(); else openBtn.focus({ preventScroll: true });
  };
  openBtn.addEventListener('click', () => setMenu(true));
  $('#close').addEventListener('click', () => setMenu(false));
  overlay.addEventListener('click', () => setMenu(false));
  $$('[data-close]').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('on')) setMenu(false); });

  /* tira de imágenes: rAF + arrastre con inercia */
  const track = $('#track'), SPEED = .8;
  let offset = 0, velocity = 0, dragging = false, startX = 0, startOff = 0, lastX = 0, lastT = 0, visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(track.parentElement);
  const half = () => track.scrollWidth / 2;
  function tick() {
    if (visible) {
      if (!dragging) {
        if (Math.abs(velocity) > .1) { offset += velocity; velocity *= .95; }
        else { velocity = 0; if (!reduce) offset -= SPEED; }
      }
      const h = half();
      if (offset <= -h) offset += h;
      if (offset > 0) offset -= h;
      track.style.transform = `translate3d(${offset}px,0,0)`;
    }
    requestAnimationFrame(tick);
  }
  track.addEventListener('pointerdown', e => {
    dragging = true; velocity = 0; startX = lastX = e.clientX; startOff = offset; lastT = performance.now();
    track.setPointerCapture(e.pointerId); track.classList.add('drag');
  });
  track.addEventListener('pointermove', e => {
    if (!dragging) return;
    const now = performance.now(), dt = Math.max(1, now - lastT);
    velocity = (e.clientX - lastX) / dt * 16;
    lastX = e.clientX; lastT = now;
    offset = startOff + (e.clientX - startX);
  });
  const up = () => { dragging = false; track.classList.remove('drag'); };
  track.addEventListener('pointerup', up);
  track.addEventListener('pointercancel', up);
  requestAnimationFrame(tick);

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  $$('.rv').forEach(el => io.observe(el));
})();
