(() => {
  const FILM = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261216_075950_92b83b6a-b2f5-4cc9-8670-b633e9ff612d.mp4';
  const FPS = 25, TMAX = 9.8;
  const KEYS = [[0, 0], [4.3, 3.62], [6.0, 3.95], [7.0, 4.3], [7.6, 4.45], [8.6, 5.96], [9.8, 6.12]];

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lin = (t, a, b) => clamp((t - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const easeOut = x => 1 - Math.pow(1 - x, 3);
  const easeIn = x => x * x * x;
  const easeIO = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

  const q = new URLSearchParams(location.search);
  const preview = q.has('preview');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (preview) document.body.classList.add('preview');
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const reel = $('.reel'), scene = $('#scene'), film = $('#film'), plate = $('#plate'), fx2 = film.getContext('2d');
  const signA = $('#signA'), signB = $('#signB'), wall = $('#wall'), zone = $('#zone'), plans = $('#plans');
  const cards = $$('.plan', plans), elite = $('.plan.elite');
  const s1 = $('#s1'), s2 = $('#s2'), prev = $('#prev'), next = $('#next'), dots = $('#dots'), dotEls = $$('i', dots);
  const hint = $('#hint'), navEl = $('.nav');

  /* ---------- película: cada cuadro se decodifica una vez ---------- */
  let frames = null, video = null;
  const cache = new Map(), loading = new Set();
  let center = 0, dirty = true, shown = false, last = '';

  function demux(buf) {
    return new Promise((ok, fail) => {
      const file = MP4Box.createFile();
      file.onError = fail;
      file.onReady = info => {
        const track = info.videoTracks[0];
        let description;
        for (const entry of file.getTrackById(track.id).mdia.minf.stbl.stsd.entries) {
          const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
          if (!box) continue;
          const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
          box.write(stream);
          description = new Uint8Array(stream.buffer, 8);
          break;
        }
        const samples = [];
        file.onSamples = (id, user, list) => {
          samples.push(...list);
          if (samples.length >= track.nb_samples) ok({ track, samples, description });
        };
        file.setExtractionOptions(track.id, null, { nbSamples: 1e6 });
        file.start();
      };
      buf.fileStart = 0;
      file.appendBuffer(buf);
      file.flush();
    });
  }

  async function decode() {
    const res = await fetch(FILM);
    if (!res.ok) throw new Error('video ' + res.status);
    const { track, samples, description } = await demux(await res.arrayBuffer());
    const big = new OffscreenCanvas(1280, 720), bx = big.getContext('2d');
    const out = [];
    let failure = null;
    const decoder = new VideoDecoder({
      output: f => {
        bx.drawImage(f, 0, 0, 1280, 720);
        const ts = f.timestamp;
        f.close();
        out.push({ ts, blob: big.convertToBlob({ type: 'image/jpeg', quality: .86 }) });
      },
      error: e => { failure = e; }
    });
    decoder.configure({ codec: track.codec, codedWidth: track.video.width, codedHeight: track.video.height, description });
    for (const s of samples) {
      decoder.decode(new EncodedVideoChunk({
        type: s.is_sync ? 'key' : 'delta',
        timestamp: Math.round(s.cts * 1e6 / s.timescale),
        duration: Math.round(s.duration * 1e6 / s.timescale),
        data: s.data
      }));
    }
    await decoder.flush();
    decoder.close();
    if (failure || !out.length) throw failure || new Error('sin cuadros');
    out.sort((a, b) => a.ts - b.ts);
    frames = await Promise.all(out.map(f => f.blob));
    dirty = true;
  }

  /* sin WebCodecs: se busca el momento dentro del video */
  function fallback() {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = FILM;
    v.addEventListener('seeked', () => { fx2.drawImage(v, 0, 0, 1280, 720); reveal(); });
    video = v;
  }

  function want(i) {
    center = i;
    for (let k = Math.max(0, i - 2); k <= Math.min(frames.length - 1, i + 6); k++) {
      if (cache.has(k) || loading.has(k)) continue;
      loading.add(k);
      createImageBitmap(frames[k]).then(bitmap => {
        loading.delete(k);
        cache.set(k, bitmap);
        while (cache.size > 36) {
          const far = [...cache.keys()].reduce((a, b) => Math.abs(b - center) > Math.abs(a - center) ? b : a);
          cache.get(far).close(); cache.delete(far);
        }
        dirty = true;
      });
    }
  }

  function reveal() {
    if (shown) return;
    shown = true;
    film.classList.add('on');
    film.addEventListener('transitionend', () => { plate.style.visibility = 'hidden'; }, { once: true });
  }

  function drawFilm(ft) {
    if (video) {
      if (video.duration && !video.seeking && Math.abs(video.currentTime - ft) > .03) video.currentTime = ft;
      return;
    }
    if (!frames) return;
    const x = clamp(ft * FPS, 0, frames.length - 1), i0 = Math.floor(x), a = x - i0;
    want(i0);
    let base = cache.get(i0);
    if (!base) {
      if (!cache.size) return;
      base = cache.get([...cache.keys()].reduce((m, n) => Math.abs(n - i0) < Math.abs(m - i0) ? n : m));
    }
    const key = i0 + ':' + a.toFixed(2) + ':' + cache.has(i0 + 1);
    if (key === last) return;
    last = key;
    fx2.globalAlpha = 1;
    fx2.drawImage(base, 0, 0, 1280, 720);
    if (a > .01 && cache.has(i0 + 1)) {
      fx2.globalAlpha = a;
      fx2.drawImage(cache.get(i0 + 1), 0, 0, 1280, 720);
      fx2.globalAlpha = 1;
    }
    reveal();
  }

  if (typeof VideoDecoder === 'undefined' || typeof MP4Box === 'undefined') fallback();
  else decode().catch(() => fallback());

  /* tiempo de la película a partir del tiempo del recorrido */
  function filmTime(T) {
    for (let i = 1; i < KEYS.length; i++) {
      if (T <= KEYS[i][0]) {
        const [a, fa] = KEYS[i - 1], [b, fb] = KEYS[i];
        return mix(fa, fb, (T - a) / (b - a));
      }
    }
    return KEYS[KEYS.length - 1][1];
  }

  /* ---------- escena ---------- */
  let S = 1, VW = 1600, VX0 = 0, narrow = false;
  function layout() {
    S = Math.max(innerWidth / 1600, innerHeight / 900);
    VW = innerWidth / S; VX0 = 800 - VW / 2; narrow = VW < 760;
    scene.style.transform = `translate(${-800 * S}px, ${-450 * S}px) scale(${S})`;
    dirty = true;
  }
  const fx = (x, w, pad = 24) => Math.min(Math.max(x, VX0 + pad), VX0 + VW - w - pad);

  function show(el, op, transform, blur) {
    op = clamp(op);
    el.style.opacity = op;
    el.style.visibility = op < .01 ? 'hidden' : 'visible';
    el.style.filter = blur > .05 ? `blur(${blur}px)` : 'none';
    if (transform != null) el.style.transform = transform;
  }

  const VP = { x: 800, y: 455 };
  function placeSign(el, qv, off, base, fadeIn, turn) {
    const s = 1 / Math.max(.06, 1 - qv);
    const x = VP.x + turn * 900 + off.x * s, y = VP.y + off.y * s;
    const blur = Math.max(0, s - 2.6) * 1.6;
    const op = clamp(fadeIn) * (1 - lin(s, 5.5, 9));
    el.style.fontSize = base + 'px';
    show(el, op, `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${s})`, blur / s);
  }

  let slideMix = 0, slideManual = null;
  function update(T) {
    const turn = easeIO(lin(T, 2.8, 4.3));
    placeSign(signA, easeIn(lin(T, 0, 1.65)) * .93, { x: 0, y: -70 }, 34, 1, turn);
    placeSign(signB, mix(-1.4, .93, easeIn(lin(T, 1.5, 3.4))), { x: 0, y: -60 }, 30, lin(T, 1.5, 1.9), turn);

    const wIn = easeOut(lin(T, 3.3, 4.2)), wOut = easeIn(lin(T, 6.0, 6.6));
    show(wall, wIn * (1 - wOut) * .92,
      `translate(${fx(1040, wall.offsetWidth) - wOut * 420 + (1 - wIn) * 260}px, 175px) perspective(900px) rotateY(-10deg)`,
      (1 - wIn) * 6 + wOut * 8);

    const zIn = easeOut(lin(T, 3.95, 4.3)), zOut = lin(T, 5.95, 6.3);
    show(zone, zIn * (1 - zOut),
      `translate(${fx(170, 330) - zOut * 160}px, ${narrow ? 390 : 330}px) perspective(1000px) rotateY(16deg) scale(${.94 + .06 * zIn})`,
      (1 - zIn) * 10 + zOut * 12);
    zone.style.pointerEvents = zIn * (1 - zOut) > .5 ? 'auto' : 'none';
    if (zIn * (1 - zOut) <= .5) zone.classList.remove('open');

    const tight = VW < 560;
    plans.classList.toggle('tight', tight);
    const pOut = easeIn(lin(T, 7.35, 7.95)), pw = tight ? 440 : 692, pfit = Math.min(1, (VW - 100) / pw);
    plans.style.transform = `translate(${fx(250, pw * pfit, 20) - pOut * 40}px, ${250 + pOut * 60 + (1 - pfit) * 120}px) scale(${pfit * (1 - pOut * .45)})`;
    [6.15, 6.35, 6.75].forEach((t0, i) => {
      const k = easeOut(lin(T, t0, t0 + .3)), sc = [.78, .89, 1][i];
      show(cards[i], k * (1 - lin(T, 7.6, 7.95)), `perspective(1200px) rotateY(-16deg) translateY(${(1 - k) * 30}px) scale(${sc})`, (1 - k) * 12);
    });
    const live = T > 6.4 && T < 7.4;
    plans.style.pointerEvents = live ? 'auto' : 'none';
    if (!live) elite.classList.remove('lift');

    const oIn = easeOut(lin(T, 7.7, 8.1));
    if (T < 8.8) slideManual = null;
    const goal = slideManual !== null ? slideManual : lin(T, 8.85, 9.3);
    slideMix += (goal - slideMix) * (slideManual === null ? 1 : .12);
    const sm = slideMix;
    show(s1, oIn * (1 - sm), `translateY(-50%) scale(${1.25 - .25 * oIn})`, (1 - oIn) * 14 + sm * 10);
    show(s2, oIn * sm, 'translateY(-50%)', (1 - sm) * 10);
    s1.style.pointerEvents = oIn * (1 - sm) > .5 ? 'auto' : 'none';
    s2.style.pointerEvents = oIn * sm > .5 ? 'auto' : 'none';
    const ao = lin(T, 8.75, 9.0);
    [prev, next].forEach(a => { a.style.opacity = ao; a.style.visibility = ao < .01 ? 'hidden' : 'visible'; });
    dots.style.opacity = oIn;
    dotEls.forEach((d, i) => d.classList.toggle('on', i === (sm >= .5 ? 1 : 0)));
    hint.style.opacity = 1 - lin(T, 0, .5);

    drawFilm(filmTime(T));
  }

  /* ---------- desplazamiento ---------- */
  let target = 0, p = 0, prevT = performance.now();
  const readScroll = () => {
    const room = reel.offsetHeight - innerHeight;
    target = room > 0 ? clamp((scrollY - reel.offsetTop) / room) : 0;
  };
  addEventListener('scroll', readScroll, { passive: true });
  addEventListener('resize', () => { layout(); readScroll(); dirty = true; });

  const fixed = preview ? (parseFloat(q.get('preview')) || 7.1) : q.has('t') ? parseFloat(q.get('t')) : null;
  let lastT = -1;
  function tick(now) {
    const dt = Math.min(.05, (now - prevT) / 1000); prevT = now;
    if (fixed !== null) { p = fixed / TMAX; }
    else if (reduce) p = target;
    else p += (target - p) * (1 - Math.exp(-dt * 7));
    const T = p * TMAX;
    if (dirty || Math.abs(T - lastT) > 1e-4 || slideManual !== null) {
      update(T); lastT = T; dirty = false;
    }
    navEl.classList.toggle('solid', scrollY > reel.offsetTop + reel.offsetHeight - innerHeight - 40);
    requestAnimationFrame(tick);
  }

  /* ---------- interacciones ---------- */
  zone.addEventListener('mouseenter', () => zone.classList.add('open'));
  zone.addEventListener('mouseleave', () => zone.classList.remove('open'));
  zone.addEventListener('focusin', () => zone.classList.add('open'));
  zone.addEventListener('click', e => { if (!e.target.closest('a')) zone.classList.toggle('open'); });
  elite.addEventListener('mouseenter', () => { if (T_live()) elite.classList.add('lift'); });
  elite.addEventListener('mouseleave', () => elite.classList.remove('lift'));
  const T_live = () => { const T = p * TMAX; return T > 6.4 && T < 7.4; };
  next.addEventListener('click', () => { slideManual = 1; dirty = true; });
  prev.addEventListener('click', () => { slideManual = 0; dirty = true; });

  function goT(t) {
    const room = reel.offsetHeight - innerHeight;
    scrollTo({ top: reel.offsetTop + t / TMAX * room, behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('[data-t]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); goT(parseFloat(a.dataset.t)); }));
  $$('[data-go]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const el = document.getElementById(a.dataset.go);
    if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }));

  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rv').forEach(el => io.observe(el));

  layout(); readScroll();
  requestAnimationFrame(tick);
})();
