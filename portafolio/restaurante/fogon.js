(() => {
  const BASE = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';
  const CLIPS = [
    BASE + 'hf_20261212_185835_f1253cbc-996a-490c-905d-677c6da14425.mp4',
    BASE + 'hf_20261212_185836_305ff7ff-0eaa-40a9-8ebd-80013923a8f3.mp4',
    BASE + 'hf_20261212_185838_789c527a-dfa7-4c0e-b4c7-0dfcd9f9d5cc.mp4'
  ];
  const hig = id => 'https://images.higgs.ai/?default=1&output=webp&url=' + encodeURIComponent(BASE + id) + '&w=1920&q=85';
  const STILL = hig('hf_20261212_185633_233ef90f-8e7e-4053-b048-5912caa9ab42.png');
  const PLATE = hig('hf_20261212_185641_f515eecd-aa12-4321-bd19-745355e006db.png');
  const FPS = 25, BG = '#110E09';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const seg = (v, a, b) => clamp((v - a) / (b - a));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => t * t * (3 - 2 * t);
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const q = new URLSearchParams(location.search);
  const forced = q.has('s') ? clamp(parseFloat(q.get('s')) || 0) : null;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  history.scrollRestoration = 'manual';
  scrollTo(0, 0);

  const story = $('#story'), cv = $('#cv'), ctx = cv.getContext('2d'), plate = $('#plate');
  const u1 = $('#u1'), s1 = $$('.blk', u1), s2t = $('#s2t'), labs = $$('.lab'), arrs = $$('.arr'), s3t = $('#s3t'), tags = $$('.tag'), dashes = $$('#dash i'), dash = $('#dash');
  const navEl = $('#nav');

  /* ---------- película: 3 clips, cada cuadro se decodifica una vez ---------- */
  const frames = [null, null, null];
  const cache = new Map(), loading = new Set();
  let still = null, introStart = 0, introDone = false, fallback = false, dirty = true;
  const vids = [];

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

  async function decodeClip(url) {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) throw new Error('video ' + res.status);
    const { track, samples, description } = await demux(await res.arrayBuffer());
    const W = 1440, H = 810;
    const big = new OffscreenCanvas(W, H), bx = big.getContext('2d');
    const out = [];
    let failure = null;
    const decoder = new VideoDecoder({
      output: f => {
        bx.drawImage(f, 0, 0, W, H);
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
    return Promise.all(out.map(f => f.blob));
  }

  /* sin WebCodecs: se busca el momento dentro de cada video */
  function startFallback() {
    fallback = true;
    CLIPS.forEach((src, i) => {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous'; v.src = src;
      v.addEventListener('seeked', () => { dirty = true; });
      vids[i] = v;
    });
    introStart = performance.now();
  }

  function want(c, i) {
    const list = frames[c];
    for (let k = Math.max(0, i - 3); k <= Math.min(list.length - 1, i + 8); k++) {
      const key = c * 1000 + k;
      if (cache.has(key) || loading.has(key)) continue;
      loading.add(key);
      createImageBitmap(list[k]).then(bmp => {
        loading.delete(key);
        cache.set(key, bmp);
        while (cache.size > 90) {
          const far = [...cache.keys()].reduce((a, b) => Math.abs(b - c * 1000 - i) > Math.abs(a - c * 1000 - i) ? b : a);
          cache.get(far).close(); cache.delete(far);
        }
        dirty = true;
      });
    }
  }

  /* devuelve una imagen dibujable para el cuadro i del clip c (o la más cercana ya lista) */
  function frameImg(c, i) {
    if (fallback) return vids[c] && vids[c].readyState > 1 ? vids[c] : null;
    const list = frames[c];
    if (!list) return null;
    i = clamp(i, 0, list.length - 1);
    want(c, i);
    const key = c * 1000 + i;
    if (cache.has(key)) return cache.get(key);
    let best = null, d = 1e9;
    for (const k of cache.keys()) if (k >= c * 1000 && k < c * 1000 + 1000 && Math.abs(k - key) < d) { d = Math.abs(k - key); best = k; }
    return best == null ? null : cache.get(best);
  }
  const lastIdx = c => (frames[c] ? frames[c].length - 1 : 105);

  async function boot() {
    still = new Image(); still.crossOrigin = 'anonymous';
    still.onload = () => { dirty = true; };
    still.src = STILL;
    plate.src = PLATE;
    if (typeof VideoDecoder === 'undefined' || typeof MP4Box === 'undefined') { startFallback(); return; }
    try {
      frames[0] = await Promise.race([decodeClip(CLIPS[0]), new Promise((_, no) => setTimeout(() => no(new Error('tiempo')), 20000))]);
      introStart = performance.now(); dirty = true;
      frames[1] = await decodeClip(CLIPS[1]);
      frames[2] = await decodeClip(CLIPS[2]);
    } catch (e) {
      if (!frames[0]) startFallback();
    }
  }

  /* ---------- geometría ---------- */
  let W = 1, H = 1, dpr = 1, u = 1, mobile = false;
  let plateR = { x: 0, y: 0, w: 1, h: 1 };
  function layout() {
    W = innerWidth; H = innerHeight;
    mobile = W <= 820;
    dpr = Math.min(devicePixelRatio || 1, 1.75);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    u = mobile ? 1 : Math.min(W / 1440, H / 810);
    story.style.height = (H * (mobile ? 2.4 : 2.6)) + 'px';
    if (!mobile) plateR = { w: 1440 * u, h: 810 * u, x: W / 2 - 720 * u, y: H / 2 - 405 * u };
    else {
      const w = 1.04 * W, h = w * 9 / 16, top = ($('#s3t').getBoundingClientRect().bottom || 220) + 24, bot = H - 70;
      plateR = { w, h, x: (W - w) / 2, y: top + (bot - top - h) / 2 };
    }
    plate.style.cssText = `left:${plateR.x}px;top:${plateR.y}px;width:${plateR.w}px;height:${plateR.h}px`;
    tags.forEach(t => {
      t.style.left = (plateR.x + parseFloat(t.dataset.fx) * plateR.w) + 'px';
      t.style.top = (plateR.y + parseFloat(t.dataset.fy) * plateR.h - (mobile ? 5 : 8.5 * u)) + 'px';
    });
    dirty = true;
  }

  function place(s) {
    const k2 = easeIO(seg(s, .02, .14));
    let w, x, y;
    if (!mobile) {
      w = mix(1394, 1477, k2) * u;
      y = H / 2 + mix(-431, -374, k2) * u;
      x = W / 2 + mix(4, -16, k2) * u - mix(.492, .48, k2) * w;
    } else {
      w = 2.2 * W;
      const cx = mix(.5, .385, k2) * W, cy = mix(.5, .53, k2) * H;
      x = cx - .485 * w; y = cy - w * 9 / 32;
    }
    return { x, y, w, h: w * 9 / 16 };
  }

  /* ---------- guion de la película según el scroll ---------- */
  function filmAt(s, now) {
    if (s <= .0005) {
      if (!introDone && introStart) {
        const t = (now - introStart) / 1000;
        if (reduce || t >= 4.2) introDone = true; else return { c: 0, t: t };
      }
      return { c: 0, t: 4.24 };
    }
    introDone = true;
    if (s < .30) return { c: 1, t: 2.0 * s / .30 };
    if (s < .40) return { c: 1, t: 2.0 + 2.2 * easeOut((s - .30) / .10) };
    if (s < .55) return { c: 1, t: 4.2 };
    if (s < .75) return { c: 2, t: 3.3 * (s - .55) / .20 };
    return { c: 2, t: 3.3 };
  }

  function drawImg(img, r, a) {
    if (!img) return;
    const iw = img.videoWidth || img.width, ih = img.videoHeight || img.height;
    ctx.globalAlpha = a;
    ctx.drawImage(img, r.x, r.y, r.w, r.h);
    if (r.y > 0 && ih) ctx.drawImage(img, 0, 0, iw, 2, r.x, 0, r.w, r.y + 1);
    ctx.globalAlpha = 1;
  }

  function drawClip(c, t, r, withTop) {
    const x = clamp(t * FPS, 0, lastIdx(c)), i0 = Math.floor(x), a = x - i0;
    if (fallback) {
      const v = vids[c];
      if (v && v.readyState > 1 && !v.seeking && Math.abs(v.currentTime - t) > .03) v.currentTime = t;
    }
    const base = frameImg(c, i0);
    if (!base) { if (still && still.complete) drawImg(still, r, 1); return; }
    drawImg(base, r, 1);
    if (a > .01 && !fallback) { const nx = frames[c] && cache.get(c * 1000 + i0 + 1); if (nx) drawImg(nx, r, a); }
  }

  function render(s, now) {
    const ft = filmAt(s, now);
    const r = place(s);
    const S = Math.round(W * dpr), Hh = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    const land = s > .75 ? easeIO(seg(s, .75, .85)) : 0;
    if (s <= .75) {
      ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      drawClip(ft.c, ft.t, r, true);
      /* costura: el primer medio segundo se disuelve desde el último cuadro del clip anterior */
      if (ft.c > 0 && ft.t < .5 && frames[ft.c - 1]) {
        const prev = frameImg(ft.c - 1, lastIdx(ft.c - 1));
        drawImg(prev, r, 1 - smooth(ft.t / .5));
      }
      /* bordes laterales e inferior contra la página */
      const fe = Math.max(40, .04 * r.w);
      ctx.fillStyle = BG;
      if (r.x > 0) ctx.fillRect(0, 0, r.x, H);
      if (r.x + r.w < W) ctx.fillRect(r.x + r.w, 0, W - r.x - r.w, H);
      if (r.y + r.h < H) ctx.fillRect(0, r.y + r.h, W, H - r.y - r.h);
      let g = ctx.createLinearGradient(r.x, 0, r.x + fe, 0); g.addColorStop(0, BG); g.addColorStop(1, 'rgba(17,14,9,0)');
      ctx.fillStyle = g; ctx.fillRect(r.x, 0, fe, H);
      g = ctx.createLinearGradient(r.x + r.w, 0, r.x + r.w - fe, 0); g.addColorStop(0, BG); g.addColorStop(1, 'rgba(17,14,9,0)');
      ctx.fillStyle = g; ctx.fillRect(r.x + r.w - fe, 0, fe, H);
      g = ctx.createLinearGradient(0, r.y + r.h, 0, r.y + r.h - fe); g.addColorStop(0, BG); g.addColorStop(1, 'rgba(17,14,9,0)');
      ctx.fillStyle = g; ctx.fillRect(r.x, r.y + r.h - fe, r.w, fe);
    } else {
      /* aterrizaje: la hamburguesa se recorta de su escenario y se posa en el pedestal de la trufa */
      ctx.clearRect(0, 0, W, H);
      const bx = .493, by = .53;
      const k = (.151 * plateR.w) / (.346 * r.w);
      const sc = mix(1, k, land);
      const c0 = { x: r.x + bx * r.w, y: r.y + by * r.h };
      const ct = { x: plateR.x + .4155 * plateR.w, y: plateR.y + .808 * plateR.h - (.833 - by) * r.h * k };
      const c = { x: mix(c0.x, ct.x, land), y: mix(c0.y, ct.y, land) };
      const rr = { w: r.w * sc, h: r.h * sc }; rr.x = c.x - bx * rr.w; rr.y = c.y - by * rr.h;
      const base = frameImg(2, lastIdx(2) > 82 ? 82 : lastIdx(2));
      drawImg2(base, rr);
      const m = clamp(land * 3), grow = mix(3, 1, m);
      ctx.save();
      ctx.globalCompositeOperation = 'destination-in';
      ctx.translate(c.x, c.y);
      ctx.scale(.2 * rr.w * grow, .36 * rr.h * grow);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      rg.addColorStop(0, '#000'); rg.addColorStop(.8, '#000'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg; ctx.fillRect(-4, -4, 8, 8);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    /* el pedestal aparece con el scroll */
    const po = smooth(seg(s, .765, .845));
    plate.style.opacity = po;
    plate.style.visibility = po > .002 ? 'visible' : 'hidden';
    /* si la hamburguesa recortada no tiene el cuadro, evita parpadeo */
    void S; void Hh;
  }
  function drawImg2(img, r) { if (img) ctx.drawImage(img, r.x, r.y, r.w, r.h); }

  /* ---------- UI ligada al scroll ---------- */
  function vis(el, o, ty = 0, extra = '') {
    el.style.opacity = o;
    el.style.visibility = o < .01 ? 'hidden' : 'visible';
    el.style.transform = (extra + ' translateY(' + ty + 'px)').trim();
  }
  function ui(s) {
    const o1 = 1 - smooth(seg(s, .02, .085));
    s1.forEach(b => vis(b, o1, -seg(s, 0, .1) * 60 * u));
    s1.forEach(b => { b.style.pointerEvents = o1 > .5 ? 'auto' : 'none'; });
    const inn = smooth(seg(s, .06, .12)), out = 1 - smooth(seg(s, .60, .72));
    vis(s2t, inn * out, (1 - easeOut(seg(s, .06, .13))) * 26 * u - easeIO(seg(s, .60, .72)) * .28 * H, 'translateX(-50%)');
    labs.forEach((l, i) => {
      const o = smooth(seg(s, .36 + .012 * i, .40 + .012 * i)) * (1 - smooth(seg(s, .555, .585)));
      l.style.opacity = o; l.style.visibility = o < .01 ? 'hidden' : 'visible';
      $('i', l).style.transform = 'scaleX(' + mix(.2, 1, easeOut(seg(s, .36 + .012 * i, .40 + .012 * i))) + ')';
    });
    const ao = smooth(seg(s, .10, .14)) * (1 - smooth(seg(s, .58, .66)));
    arrs.forEach(a => { a.style.opacity = ao; a.style.visibility = ao < .01 ? 'hidden' : 'visible'; });
    dash.style.opacity = 1 - smooth(seg(s, .68, .76));
    const act = s < .08 ? 0 : s < .8 ? 1 : 2;
    dashes.forEach((d, i) => d.classList.toggle('on', i === act));
    const o3 = smooth(seg(s, .80, .88));
    vis(s3t, o3, (1 - easeOut(seg(s, .80, .88))) * 30 * u);
    s3t.style.pointerEvents = o3 > .5 ? 'auto' : 'none';
    tags.forEach((t, i) => {
      const o = smooth(seg(s, .83 + .01 * i, .89 + .01 * i));
      vis(t, o, (1 - easeOut(seg(s, .83 + .01 * i, .89 + .01 * i))) * 10, 'translateX(-50%)');
    });
    if (mobile) {
      const r = place(s), fr = [[.612, .232], [.595, .357], [.617, .598], [.598, .710]];
      labs.forEach((l, i) => {
        const x = r.x + fr[i][0] * r.w + 7, y = r.y + fr[i][1] * r.h;
        l.style.setProperty('--lx', x + 'px'); l.style.setProperty('--ly', y + 'px'); l.style.setProperty('--lw', Math.max(10, .655 * W - x) + 'px');
      });
    }
  }

  /* ---------- bucle ---------- */
  let sm = 0, prevT = performance.now(), lastS = -1;
  function frame(now) {
    const dt = Math.min(.05, (now - prevT) / 1000); prevT = now;
    const target = forced != null ? forced : clamp(scrollY / Math.max(1, story.offsetHeight - H));
    sm = reduce || forced != null ? target : sm + (target - sm) * (1 - Math.exp(-dt * 9));
    if (Math.abs(sm - target) < .0003) sm = target;
    const intro = !introDone && introStart > 0;
    if (dirty || sm !== lastS || intro || fallback) {
      lastS = sm; dirty = false;
      render(sm, now);
      ui(sm);
    }
    navEl.classList.toggle('solid', scrollY > story.offsetHeight - H - 40);
    requestAnimationFrame(frame);
  }

  /* ---------- eventos ---------- */
  function goTo(s) { scrollTo({ top: s * (story.offsetHeight - H), behavior: reduce ? 'auto' : 'smooth' }); }
  $('#next').addEventListener('click', () => goTo(.40));
  $('#prev').addEventListener('click', () => goTo(.30));
  $$('[data-go]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const el = document.getElementById(a.dataset.go === 'extras' || a.dataset.go === 'sede' ? a.dataset.go : 'pedido') || $('#pedido');
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - 70, behavior: reduce ? 'auto' : 'smooth' });
  }));
  $('.logo').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });
  addEventListener('resize', layout);
  document.fonts.ready.then(() => {
    layout();
    $$('.reveal').forEach((el, i) => {
      if (reduce) return;
      const an = el.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 1000, delay: 150 + 80 * i, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
      an.onfinish = () => { el.style.opacity = ''; };
    });
  });
  layout();
  boot();
  requestAnimationFrame(frame);

  /* ---------- carta dinámica ---------- */
  const MENU = [
    ['Clásica', 'Doble smash, cheddar, pepinillos, cebolla y salsa de la casa.', 22900, .0993, .60],
    ['Tocineta', 'Doble smash, tocineta ahumada crocante, cheddar y salsa BBQ.', 26900, .268, .55],
    ['Trufa', 'Doble smash, champiñones salteados, queso suizo y mayonesa de trufa.', 31900, .4174, .62],
    ['Pollo crocante', 'Pollo apanado, lechuga, pepinillos y mayonesa suave.', 24900, .568, .45],
    ['Fuego', 'Doble smash, jalapeños, pepper jack y salsa picante.', 27900, .720, .63],
    ['Huerta', 'Medallón de hongos y garbanzos, aguacate, tomate y lechuga.', 23900, .8917, .53]
  ];
  const cop = n => '$' + Math.round(n).toLocaleString('es-CO');
  const cart = new Map();
  const cardsEl = $('#cards');
  const ZOOM = 6.2;
  cardsEl.innerHTML = MENU.map((m, i) => {
    const px = clamp((m[3] * ZOOM - .5) / (ZOOM - 1)) * 100, py = clamp((m[4] * ZOOM * 9 / 16 - .4) / (ZOOM * 9 / 16 - .8)) * 100;
    return `<li><div class="ph" role="img" aria-label="${m[0]}" style="--img:url('${PLATE}');background-size:${ZOOM * 100}% auto;background-position:${px}% ${py}%"></div><div class="tx"><h3>${m[0]}</h3><p>${m[1]}</p><div class="row"><b>${cop(m[2])}</b><button class="add" type="button" data-i="${i}">Agregar</button></div></div></li>`;
  }).join('');
  function renderCart() {
    const list = $('#cartList');
    list.innerHTML = [...cart.entries()].map(([i, n]) => `<li><span>${MENU[i][0]}</span><span class="q"><button type="button" data-d="-1" data-i="${i}" aria-label="Quitar uno">−</button>${n}<button type="button" data-d="1" data-i="${i}" aria-label="Agregar uno">+</button></span></li>`).join('');
    $('#cartEmpty').hidden = cart.size > 0;
    let total = 0, lines = [];
    cart.forEach((n, i) => { total += n * MENU[i][2]; lines.push(`${n} x ${MENU[i][0]}`); });
    const ex = $$('.ex input:checked').map(c => { total += +c.dataset.p; return c.dataset.n; });
    $('#tot').textContent = cop(total);
    const msg = 'Hola El Fogón, quiero hacer este pedido:\n' + (lines.length ? lines.map(l => '- ' + l).join('\n') : '- (aún sin elegir)') + (ex.length ? '\nExtras: ' + ex.join(', ') : '') + '\nTotal: ' + cop(total);
    const send = $('#send');
    send.href = 'https://wa.me/573106995632?text=' + encodeURIComponent(msg);
    send.setAttribute('aria-disabled', cart.size ? 'false' : 'true');
  }
  cardsEl.addEventListener('click', e => { const b = e.target.closest('.add'); if (!b) return; const i = +b.dataset.i; cart.set(i, (cart.get(i) || 0) + 1); renderCart(); });
  $('#cartList').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i, n = (cart.get(i) || 0) + +b.dataset.d; n > 0 ? cart.set(i, n) : cart.delete(i); renderCart(); });
  $$('.ex input').forEach(c => c.addEventListener('change', renderCart));
  renderCart();
  window.__fogon = { get s() { return sm; }, goTo };
})();
