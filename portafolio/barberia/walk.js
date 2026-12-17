(() => {
  const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
  const FILM = CDN + 'hf_20261216_084447_3bbaa061-ffaa-47af-b573-8e48391b3571.mp4';
  const IDLE = CDN + 'hf_20261216_084449_c9b2a33a-5a71-44e2-b94c-ac8a12eb23c4.mp4';
  const RAZOR = CDN + 'hf_20261216_071431_af41ba8e-788d-4ad6-a33a-8429b27a69e9.mp4';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = v => Math.min(1, Math.max(0, v));
  const money = n => '$' + n.toLocaleString('es-CO');
  const preview = new URLSearchParams(location.search).has('preview');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mobile = () => innerWidth <= 767;

  const walk = $('.walk'), stage = $('.stage'), canvas = $('canvas'), ctx = canvas.getContext('2d');
  const nav = $('.nav'), wordmark = $('.wordmark'), cue = $('.cue'), sheet = $('.sheet');
  const prices = $('.prices'), pin = $('.pin-in'), cols = $$('.col'), cards = $$('.service');
  const notice = $('.notice');
  let VH = innerHeight, VW = innerWidth, WALK, HOLD, PRINT;
  let lastY = -1, dirty = true, atChair = false, progress = 0;

  history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  /* bucle sin salto: dos reproductores del mismo video con fundido corto */
  function loop(box, src, preload) {
    const v = [0, 1].map(i => {
      const e = document.createElement('video');
      e.muted = true; e.playsInline = true; e.preload = preload; e.src = src;
      e.style.opacity = i ? 0 : 1;
      box.append(e);
      return e;
    });
    let cur = 0, on = false, swapping = false;
    return {
      play() { if (on) return; on = true; v[cur].play().catch(() => {}); },
      pause() { on = false; v.forEach(e => e.pause()); },
      reset() {
        this.pause(); cur = 0; swapping = false;
        v.forEach((e, i) => { e.style.transition = 'none'; e.style.opacity = i ? 0 : 1; if (e.readyState) e.currentTime = 0; });
      },
      tick() {
        const a = v[cur];
        if (!on || swapping || !(a.currentTime >= 4 || a.ended)) return;
        swapping = true;
        const b = v[1 - cur];
        b.currentTime = 0; b.play().catch(() => {});
        a.style.zIndex = 1; b.style.zIndex = 2;
        b.style.transition = 'opacity .2s'; b.style.opacity = 1;
        setTimeout(() => {
          if (!swapping) return;
          a.pause(); a.style.transition = 'none'; a.style.opacity = 0;
          cur = 1 - cur; swapping = false;
        }, 220);
      }
    };
  }
  const idle = preview ? null : loop($('.idle'), IDLE, 'auto');
  const razor = preview ? null : loop($('.card .loop'), RAZOR, 'metadata');

  /* ---------- película de entrada ---------- */
  let frames = null, size = null, scrub = null;
  const cache = new Map(), loading = new Set();
  let center = 0;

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
        file.setExtractionOptions(track.id);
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
    const W = innerWidth >= 1024 ? 1920 : 1280, H = W * 9 / 16;
    const big = new OffscreenCanvas(W, H), bx = big.getContext('2d');
    const tiny = new OffscreenCanvas(32, 18), tx = tiny.getContext('2d', { willReadFrequently: true });
    const out = [];
    let failure = null;
    const decoder = new VideoDecoder({
      output: f => {
        bx.drawImage(f, 0, 0, W, H);
        tx.drawImage(f, 0, 0, 32, 18);
        f.close();
        out.push({ t: out.length, ts: f.timestamp, thumb: tx.getImageData(0, 0, 32, 18).data, blob: big.convertToBlob({ type: 'image/jpeg', quality: .9 }) });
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
    const diff = out.map((f, i) => {
      if (!i) return Infinity;
      let sum = 0;
      for (let k = 0; k < f.thumb.length; k += 4) sum += Math.abs(f.thumb[k] - out[i - 1].thumb[k]) + Math.abs(f.thumb[k + 1] - out[i - 1].thumb[k + 1]) + Math.abs(f.thumb[k + 2] - out[i - 1].thumb[k + 2]);
      return sum;
    });
    /* quita los cuadros casi repetidos, que se verían como tirones */
    const kept = out.filter((f, i) => i === 0 || i >= out.length - 1 || !(diff[i] < .25 * Math.min(diff[i - 1], diff[i + 1])));
    frames = await Promise.all(kept.map(f => f.blob));
    size = [W, H];
    dirty = true;
  }

  /* sin WebCodecs: se busca el momento dentro del video */
  function fallback() {
    const v = document.createElement('video');
    v.className = 'scrub'; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = FILM;
    canvas.after(v);
    v.addEventListener('loadeddata', () => { dirty = true; });
    v.addEventListener('seeked', () => { dirty = true; });
    scrub = v;
  }

  function want(i) {
    center = i;
    for (let k = Math.max(0, i - 3); k <= Math.min(frames.length - 1, i + 8); k++) {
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

  function paint(img, alpha, p) {
    const [w, h] = size, s = Math.max(canvas.width / w, canvas.height / h);
    const anchor = mobile() ? .5 - .12 * p : 1 - .5 * clamp(p / .25);
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, (canvas.width - w * s) * anchor, (canvas.height - h * s) / 2, w * s, h * s);
    ctx.globalAlpha = 1;
  }

  function draw(p) {
    if (scrub) {
      if (scrub.duration && !scrub.seeking) {
        const t = p * (scrub.duration - .05);
        if (Math.abs(scrub.currentTime - t) > .03) scrub.currentTime = t;
      }
      return;
    }
    if (!frames) return;
    const f = p * (frames.length - 1), a = Math.floor(f), mix = f - a;
    want(a);
    let base = cache.get(a);
    if (!base) {
      if (!cache.size) return;
      base = cache.get([...cache.keys()].reduce((x, y) => Math.abs(y - a) < Math.abs(x - a) ? y : x));
    }
    paint(base, 1, p);
    if (mix > .001 && cache.has(a + 1)) paint(cache.get(a + 1), mix, p);
  }

  /* ---------- recibos ---------- */
  const receipts = cols.map(col => {
    const paper = $('.paper', col);
    return {
      col, paper, lcd: $('.lcd', col),
      lines: $$('li', paper).map(li => ({ el: li, value: +li.dataset.v })),
      total: $('.sum', paper), shown: -1
    };
  });
  receipts.forEach(r => {
    r.lines.forEach(l => { l.el.lastElementChild.textContent = money(l.value); });
    r.sumValue = r.lines.reduce((s, l) => s + l.value, 0);
    r.total.lastElementChild.textContent = money(r.sumValue);
  });

  function print(r, p) {
    r.paper.style.clipPath = `inset(0 0 ${(1 - p) * 100}% 0)`;
    r.paper.style.translate = `0 ${-8 * (1 - p)}px`;
    const edge = p * r.paper.offsetHeight;
    const done = el => el.offsetTop - r.paper.offsetTop + el.offsetHeight <= edge + 1;
    const value = done(r.total) ? r.sumValue : r.lines.reduce((s, l) => s + (done(l.el) ? l.value : 0), 0);
    if (value !== r.shown) { r.shown = value; r.lcd.textContent = money(value); }
  }

  /* ---------- medidas ---------- */
  const docTop = el => el.getBoundingClientRect().top + scrollY;

  function layout() {
    VW = innerWidth; VH = innerHeight;
    WALK = 1.2 * VH; HOLD = .35 * VH; PRINT = .75 * VH;
    const root = document.documentElement.style;
    root.setProperty('--vh', VH + 'px');
    root.setProperty('--nh', notice.offsetHeight + 'px');
    walk.style.height = preview ? VH + 'px' : WALK + HOLD + 2 * VH + 'px';
    sheet.style.marginTop = preview ? '0' : -VH + 'px';
    const still = preview || mobile();
    prices.style.height = still ? 'auto' : VH + PRINT + 'px';
    if (preview) { $('.pin').style.cssText = 'position:static;height:auto;overflow:visible'; pin.style.transform = ''; }
    else pin.style.transform = mobile() ? '' : `scale(${Math.min(1, VH / Math.max(1, pin.offsetHeight + 16))})`;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(stage.clientWidth * dpr);
    canvas.height = Math.round(stage.clientHeight * dpr);
    lastY = -1; dirty = true;
  }

  function update() {
    const y = scrollY;
    if (y !== lastY || dirty) {
      lastY = y; dirty = false;
      progress = preview ? 0 : clamp(y / WALK);
      const light = sheet.getBoundingClientRect().top <= notice.offsetHeight + 40 && !document.body.classList.contains('menu-open');
      nav.classList.toggle('light', light);
      wordmark.style.opacity = light || document.body.classList.contains('menu-open') ? 1 : clamp((progress - .14) / .10);
      const c = clamp(1 - progress / .06);
      cue.style.opacity = c;
      cue.style.visibility = c ? 'visible' : 'hidden';
      draw(progress);

      const chair = !preview && progress >= .995 && y < WALK + HOLD + VH;
      if (chair !== atChair) {
        atChair = chair;
        stage.classList.toggle('chair', chair);
        if (chair) idle.play(); else idle.pause();
      }
      if (!chair && progress < .995 && idle) idle.reset();

      cards.forEach((card, i) => {
        const box = card.getBoundingClientRect(), img = $('.shot', card);
        const stagger = mobile() ? (i % 2) * .08 : i * .07;
        const q = preview || reduce ? 1 : 1 - Math.pow(1 - clamp((VH - box.top) / (.6 * VH) - stagger), 3);
        const u = VW / (VW <= 767 ? 420 : VW <= 1023 ? 1000 : 1440);
        card.firstElementChild.style.transform = `translateY(${(1 - q) * 160 * u}px)`;
        const k = clamp((VH - box.top) / (VH + box.height));
        img.style.transform = `translateY(${preview || reduce ? 0 : (.5 - k) * .1 * box.height}px) scale(1.08)`;
      });

      const start = docTop(prices);
      receipts.forEach((r, i) => {
        let p = 1;
        if (!preview) {
          p = mobile()
            ? clamp((.92 * VH - r.col.getBoundingClientRect().top) / (.55 * VH))
            : clamp(((y - start) / PRINT - [0, .04, .12][i]) / .88);
        }
        print(r, p);
      });
    }
    if (idle) idle.tick();
    if (razor) razor.tick();
  }

  /* ---------- desplazamiento y menú ---------- */
  const lenis = !preview && !reduce && window.Lenis ? new Lenis({ lerp: .1, wheelMultiplier: 1 }) : null;
  const burger = $('.burger');

  function menu(open) {
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (lenis) open ? lenis.stop() : lenis.start();
    dirty = true;
  }
  burger.addEventListener('click', () => menu(!document.body.classList.contains('menu-open')));
  addEventListener('keydown', e => { if (e.key === 'Escape') menu(false); });

  $$('[data-go]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.dataset.go;
    menu(false);
    let y = docTop(document.getElementById(id));
    if (id === 'historia') y = docTop(sheet);
    else if (id === 'precios' && !mobile()) y += preview ? 0 : PRINT;
    else y -= 90;
    if (lenis) lenis.scrollTo(y, { duration: 2.2, easing: t => 1 - Math.pow(1 - t, 4), force: true });
    else scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }));

  const reveal = new IntersectionObserver(list => list.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); reveal.unobserve(e.target); }
  }), { threshold: .2 });
  $$('.rv').forEach(el => preview ? el.classList.add('in') : reveal.observe(el));
  if (razor) new IntersectionObserver(([e]) => e.isIntersecting ? razor.play() : razor.pause()).observe($('.card'));

  addEventListener('resize', () => { if (innerWidth !== VW || Math.abs(innerHeight - VH) > 120) layout(); });
  layout();
  document.fonts.ready.then(layout);

  if (!preview) {
    if (window.MP4Box && window.VideoDecoder && window.OffscreenCanvas) decode().catch(err => { console.warn('walk-in:', err); fallback(); });
    else fallback();
  }

  requestAnimationFrame(function tick(t) {
    if (lenis) lenis.raf(t);
    update();
    requestAnimationFrame(tick);
  });
})();
