(() => {
  const A = window.FIT_ASSETS;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => '$' + n.toLocaleString('es-CO');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EASE = 'cubic-bezier(.19,.75,.22,1)';
  document.documentElement.style.setProperty('--sheet', `url("${A.sheet}")`);

  const F = [
    { n: 'Fresa Cacao', l: ['Fresa', 'Cacao'], p: 8900, coat: 'Cobertura de yogur rosado', bg: '#f7bdcb', c: 753, g: 20,
      d: 'Fresas liofilizadas dobladas en una barra de cacao con cobertura de yogur rosado. 20 g de proteína vegetal.',
      ing: 'Proteína de arveja, dátiles, fresas liofilizadas, nibs de cacao, aceite de coco, yogur vegetal en polvo, sal marina.',
      has: ['leche', 'soya'], may: ['maní', 'frutos secos'], alt: 'Barra partida en dos con cobertura rosada, salsa de fresa y trozos de fruta en el aire' },
    { n: 'Almendra Tostada', l: ['Almendra', 'Tostada'], p: 8900, coat: 'Cobertura de chocolate con leche', bg: '#e8c2a6', c: 769, g: 20,
      d: 'Almendras tostadas lentamente y una cinta de crema de almendra en una barra crocante de cacao, bañada en chocolate con leche. 20 g de proteína.',
      ing: 'Proteína de suero, almendras tostadas, crema de almendra, cacao, jarabe de arroz, chocolate con leche, sal.',
      has: ['almendras', 'leche', 'soya'], may: ['maní'], alt: 'Barra de chocolate con leche partida, crema de almendra y almendras volando' },
    { n: 'Arándano Avena', l: ['Arándano', 'Avena'], p: 8500, coat: 'Cobertura de yogur de arándano', bg: '#d9b8e8', c: 741, g: 18,
      d: 'Avena tostada y arándanos enteros prensados en una barra suave, bajo una cobertura lila de yogur. 18 g de proteína.',
      ing: 'Avena integral, proteína de suero, arándanos, miel, mantequilla de semillas, yogur en polvo, canela.',
      has: ['avena', 'leche'], may: ['soya', 'frutos secos'], alt: 'Barra lila partida con salsa de arándano y avena volando' },
    { n: 'Miel Vainilla', l: ['Miel', 'Vainilla'], p: 8900, coat: 'Cobertura de chocolate blanco', bg: '#f6d38a', c: 769, g: 20,
      d: 'Un centro suave de turrón de vainilla con miel de flores silvestres, bañado en chocolate blanco dorado. 20 g de proteína.',
      ing: 'Proteína de suero, miel de flores, vainilla natural, clara de huevo, chocolate blanco, aceite de girasol.',
      has: ['leche', 'soya', 'huevo'], may: ['frutos secos', 'maní'], alt: 'Barra dorada partida con miel y flores de vainilla en el aire' },
    { n: 'Masa de Galleta', l: ['Galleta', 'Masa'], p: 9500, coat: 'Cobertura de cacao oscuro', bg: '#b8ccf0', c: 761, g: 20, out: true, altId: 1,
      d: 'Trozos de masa de galleta y chips de chocolate oscuro con cobertura de cacao y un remolino de crema de vainilla. 20 g de proteína.',
      ing: 'Proteína de suero, harina de avena, chips de chocolate oscuro, crema de vainilla, mantequilla de semillas, cacao.',
      has: ['gluten', 'leche', 'soya'], may: ['frutos secos', 'maní'], alt: 'Barra de cacao oscuro partida con crema de vainilla y chips volando' }
  ];
  const SIZES = [6, 12, 18];
  const WINS = { m: { n: 'Furgón de la mañana', h: '10 a. m. – 1 p. m.', p: 5000 }, e: { n: 'Mensajero de la tarde', h: '5 – 8 p. m.', p: 8000 } };
  const PEOPLE = [{ n: 'Tali Pérez', a: 'Casa Loft La Despensa, Cra. 5 n.º 12-30, Envigado' }, { n: 'Nico Ruiz', a: 'Estudio Nueve, Cl. 21 n.º 8-14, Envigado' }, { n: 'Uma Flórez', a: 'Casa Zarzamora, Cra. 9 n.º 4-18, Envigado' }];
  const COVERS = ['¡Para ti!', 'Feliz cumple', 'Gracias'];

  /* ---------- estado ---------- */
  let cur = 0, qty = 1, box = Array(6).fill(null), undoStack = [];
  let dlv = { day: 0, win: 'm', who: 0 }, note = { text: '', cover: 0, open: false };
  const stack = []; let opener = null, lastDir = 1, firstRender = true;

  const filled = () => box.filter(x => x !== null).length;
  const counts = () => { const c = [0, 0, 0, 0, 0]; box.forEach(x => { if (x !== null) c[x]++; }); return c; };
  const snap = label => { undoStack.push({ label, box: [...box] }); if (undoStack.length > 32) undoStack.shift(); };
  const nextSize = n => SIZES.find(s => s >= n);
  function add(id, n) {
    const total = filled() + n;
    if (total > 18) return false;
    snap(`Añadiste ${n} ${F[id].n}`);
    const size = Math.max(box.length, nextSize(total));
    while (box.length < size) box.push(null);
    let k = n; for (let i = 0; i < box.length && k; i++) if (box[i] === null) { box[i] = id; k--; }
    return true;
  }
  const replace = (slot, id) => { snap(`Cambiaste por ${F[id].n}`); box[slot] = id; };
  const removeOne = id => { const i = box.lastIndexOf(id); if (i < 0) return; snap(`Quitaste ${F[id].n}`); box[i] = null; };
  function resize(size) {
    snap(`Cambiaste a ${size} barras`);
    if (size < filled()) { const keep = []; box.forEach(x => { if (x !== null) keep.push(x); }); box = keep.slice(0, size); }
    else { const keep = box.filter((x, i) => x !== null || i < size); box = keep.slice(0, size); while (box.length < size) box.push(null); }
    while (box.length < size) box.push(null);
    box = box.slice(0, size);
  }
  function mix() {
    const full = filled() === box.length;
    snap(full ? 'Remezclaste la caja' : 'Llenaste con una mezcla');
    const ok = [0, 1, 2, 3];
    if (full) { const off = Math.floor(Math.random() * 4); box = box.map((_, i) => ok[(i + off) % 4]); box[Math.floor(Math.random() * box.length)] = ok[Math.floor(Math.random() * 4)]; return; }
    const c = counts();
    box.forEach((x, i) => { if (x === null) { const id = ok.reduce((a, b) => c[b] < c[a] ? b : a); box[i] = id; c[id]++; } });
  }
  const emptyBox = () => { snap('Vaciaste la caja'); box = box.map(() => null); };
  const undo = () => { const u = undoStack.pop(); if (!u) return null; box = u.box; return u.label; };

  /* ---------- héroe ---------- */
  const stage = $('#stage'), picks = $('#picks'), buy = $('#buy'), cntEl = $('#cnt'), toast = $('#toast');
  const bursts = F.map((f, i) => {
    const b = document.createElement('div'); b.className = 'burst' + (i === cur ? ' on' : '');
    const im = document.createElement('img'); im.className = 'src'; im.alt = f.alt; im.decoding = 'async';
    im.crossOrigin = 'anonymous'; im.src = A.bursts[i];
    im.onerror = () => { if (im.crossOrigin) { im.removeAttribute('crossorigin'); im.dataset.nocors = '1'; im.src = A.bursts[i]; } };
    b.append(im); stage.append(b);
    return { el: b, img: im, pieces: [], anims: [], bar: null, done: false };
  });

  function doSplit(i) {
    const B = bursts[i]; if (B.done || B.img.dataset.nocors || !B.img.complete || !B.img.naturalWidth) return false;
    const W = 700, H = 700, c = document.createElement('canvas'); c.width = W; c.height = H;
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(B.img, 0, 0, W, H);
    let data; try { data = x.getImageData(0, 0, W, H); } catch (e) { B.done = true; return false; }
    const d = data.data, N = W * H, lab = new Int32Array(N), st = new Int32Array(N), regs = [];
    let id = 0;
    for (let p = 0; p < N; p++) {
      if (lab[p] || d[p * 4 + 3] < 40) continue;
      id++; let sp = 0, cnt = 0; st[sp++] = p; lab[p] = id;
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      while (sp) {
        const q = st[--sp]; cnt++; const qx = q % W, qy = (q / W) | 0;
        if (qx < x0) x0 = qx; if (qx > x1) x1 = qx; if (qy < y0) y0 = qy; if (qy > y1) y1 = qy;
        if (qx > 0 && !lab[q - 1] && d[(q - 1) * 4 + 3] >= 40) { lab[q - 1] = id; st[sp++] = q - 1; }
        if (qx < W - 1 && !lab[q + 1] && d[(q + 1) * 4 + 3] >= 40) { lab[q + 1] = id; st[sp++] = q + 1; }
        if (qy > 0 && !lab[q - W] && d[(q - W) * 4 + 3] >= 40) { lab[q - W] = id; st[sp++] = q - W; }
        if (qy < H - 1 && !lab[q + W] && d[(q + W) * 4 + 3] >= 40) { lab[q + W] = id; st[sp++] = q + W; }
      }
      regs.push({ id, cnt, x0, y0, x1, y1 });
    }
    if (!regs.length) { B.done = true; return false; }
    regs.sort((a, b) => b.cnt - a.cnt);
    const bar = regs[0], min = Math.max(8, N * 1.5e-5);
    const keep = regs.slice(1).filter(r => r.cnt > min).slice(0, 40);
    const keepIds = new Set(keep.map(r => r.id));
    const remap = new Int32Array(id + 1); remap[bar.id] = bar.id;
    keep.forEach(r => remap[r.id] = r.id);
    regs.forEach(r => { if (r.id !== bar.id && !keepIds.has(r.id)) remap[r.id] = bar.id; });
    for (let p = 0; p < N; p++) if (lab[p]) lab[p] = remap[lab[p]];
    for (let pass = 0; pass < 3; pass++) {
      const nl = lab.slice();
      for (let p = 0; p < N; p++) {
        if (lab[p] || d[p * 4 + 3] === 0) continue;
        const px = p % W; let l = 0;
        if (px > 0) l = lab[p - 1]; if (!l && px < W - 1) l = lab[p + 1]; if (!l && p >= W) l = lab[p - W]; if (!l && p < N - W) l = lab[p + W];
        if (l) nl[p] = l;
      }
      lab.set(nl);
    }
    const mk = (r, wholeId) => {
      const bx = wholeId ? 0 : r.x0, by = wholeId ? 0 : r.y0, bw = wholeId ? W : r.x1 - r.x0 + 1, bh = wholeId ? H : r.y1 - r.y0 + 1;
      const cv = document.createElement('canvas'); cv.width = bw; cv.height = bh;
      const cx = cv.getContext('2d'), im = cx.createImageData(bw, bh), o = im.data;
      for (let yy = 0; yy < bh; yy++) for (let xx = 0; xx < bw; xx++) {
        const p = (by + yy) * W + bx + xx;
        if (lab[p] === r.id) { const k = (yy * bw + xx) * 4, s = p * 4; o[k] = d[s]; o[k + 1] = d[s + 1]; o[k + 2] = d[s + 2]; o[k + 3] = d[s + 3]; }
      }
      cx.putImageData(im, 0, 0);
      return { cv, bx, by, bw, bh };
    };
    const pcs = document.createElement('div'); pcs.className = 'pcs';
    const bc = (bar.x0 + bar.x1) / 2 / W, bcy = (bar.y0 + bar.y1) / 2 / H;
    keep.forEach(r => {
      const m = mk(r, false); m.cv.style.cssText = `left:${m.bx / W * 100}%;top:${m.by / H * 100}%;width:${m.bw / W * 100}%;height:${m.bh / H * 100}%`;
      pcs.append(m.cv);
      B.pieces.push({ el: m.cv, dx: bc - (m.bx + m.bw / 2) / W, dy: bcy - (m.by + m.bh / 2) / H, dist: Math.hypot(bc - (m.bx + m.bw / 2) / W, bcy - (m.by + m.bh / 2) / H) });
    });
    const bm = mk(bar, true); bm.cv.className = 'bar';
    B.el.append(pcs, bm.cv); B.el.classList.add('split'); B.done = true;
    if (!reduce) B.pieces.forEach((p, k) => {
      const dur = 2400 + Math.random() * 1700, fx = (Math.random() * 5.4 - 2.7) + '%', fy = -(4 + Math.random() * 4) + '%', fr = (Math.random() * 6.6 - 3.3) + 'deg';
      const a = p.el.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${fx} ${fy}`, rotate: fr }], { duration: dur, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', delay: -Math.random() * dur });
      if (i !== cur) a.pause();
      B.anims.push(a);
    });
    if (i === cur) popPieces(i);
    return true;
  }
  const splitQueue = []; let splitting = false;
  function ensureSplit(i, now) {
    const B = bursts[i]; if (B.done) return;
    if (now) { if (!B.img.complete) { B.img.addEventListener('load', () => doSplit(i), { once: true }); return; } doSplit(i); return; }
    if (!splitQueue.includes(i)) splitQueue.push(i);
    if (splitting) return; splitting = true;
    const run = () => { const n = splitQueue.shift(); if (n === undefined) { splitting = false; return; } const Bn = bursts[n]; const go = () => { try { doSplit(n); } catch (e) {} setTimeout(run, 60); }; Bn.img.complete ? go() : Bn.img.addEventListener('load', go, { once: true }); };
    setTimeout(run, 1300);
  }
  function popPieces(i) {
    const B = bursts[i]; if (reduce) return;
    B.pieces.forEach((p, k) => {
      p.el.animate([{ transform: `translate(${p.dx * .92 * stage.offsetWidth}px, ${p.dy * .92 * stage.offsetHeight}px) scale(.3) rotate(${(Math.random() < .5 ? -1 : 1) * (24 + Math.random() * 30)}deg)`, opacity: 0 }, { opacity: 1, offset: .16 }, { transform: 'none', opacity: 1 }],
        { duration: 820, easing: 'cubic-bezier(.17,.89,.32,1.2)', delay: 70 + Math.min(190, p.dist * 380) + (k % 5) * 12, fill: 'backwards' });
    });
  }

  picks.innerHTML = F.map((f, i) => `<button class="pick" type="button" data-act="pick" data-i="${i}" aria-pressed="${i === cur}" aria-label="${esc(f.n)}${f.out ? ' (agotado)' : ''}"><span class="foil f${i}" role="img" aria-hidden="true"></span><span class="tip">${esc(f.n)}${f.out ? ' · Agotado' : ''}</span><span class="bdg" hidden></span></button>`).join('');
  const pickEls = $$('.pick', picks);

  function setNames(i) { $('#l1').textContent = F[i].l[0]; $('#l2').textContent = F[i].l[1]; }
  function renderBuy() {
    const f = F[cur], total = filled(), grows = total + qty > box.length && total + qty <= 18;
    let tools;
    if (f.out) tools = `<div class="soldtag"><svg class="i" style="stroke-width:4"><use href="#i-burst"/></svg>Agotado</div><button class="pill out" type="button" data-act="alt">Prueba ${esc(F[f.altId].n)} <svg class="i"><use href="#i-arrow"/></svg></button>`;
    else if (total + qty > 18) tools = `<button class="pill out" type="button" data-act="open" data-s="box">Caja llena · Cambia una barra <svg class="i"><use href="#i-arrow"/></svg></button>`;
    else tools = `<div class="step"><button type="button" data-act="qm" aria-label="Menos" ${qty <= 1 ? 'disabled' : ''}><svg class="i"><use href="#i-minus"/></svg></button><span>${qty}</span><button type="button" data-act="qp" aria-label="Más"><svg class="i"><use href="#i-plus"/></svg></button></div><button class="pill" type="button" data-act="add">Añadir a la caja <i>${money(f.p * qty)}</i></button>`;
    buy.innerHTML = `<p class="d">${esc(f.d)}</p><button class="ing" type="button" data-act="open" data-s="ing" data-i="${cur}">Ingredientes y alérgenos <b>+</b></button><div class="tools">${tools}</div><p class="hint">${grows && !f.out ? `Esto lleva tu mezcla a una caja de ${nextSize(total + qty)} barras.` : ''}</p>`;
  }
  function renderCount() {
    const n = filled(); cntEl.textContent = n; cntEl.parentElement.setAttribute('aria-label', `Mi caja, ${n} barras`);
    const c = counts(); pickEls.forEach((p, i) => { const b = $('.bdg', p); b.hidden = !c[i]; b.textContent = c[i]; });
  }
  function bump(el, from, ms) { if (!reduce) el.animate([{ transform: `scale(${from})` }, { transform: 'scale(1)' }], { duration: ms, easing: EASE }); }

  function setFlavour(i, dir = 1, force) {
    if (i === cur && !force) { const b = bursts[cur].el; if (!reduce) b.animate([{ transform: 'none' }, { transform: 'scale(1.033) rotate(1.5deg)' }, { transform: 'none' }], { duration: 420, easing: EASE }); return; }
    const prev = cur; cur = i; qty = 1; lastDir = dir;
    document.body.dataset.f = i;
    document.documentElement.style.setProperty('--bg', F[i].bg); $('meta[name=theme-color]').content = F[i].bg;
    stage.style.setProperty('--c', F[i].c);
    bursts.forEach((b, k) => { b.el.classList.toggle('on', k === i); b.anims.forEach(a => k === i ? a.play() : a.pause()); });
    ensureSplit(i, true);
    const B = bursts[i].el;
    if (!reduce) {
      B.getAnimations().filter(a => a instanceof Animation && a.effect && a.effect.getKeyframes && !a.id).forEach(() => {});
      B.animate([{ transform: `translateX(${dir * 9}%) rotate(${dir * 10}deg) scale(.88)` }, { transform: 'none' }], { duration: 495, easing: EASE });
      $('#name').animate([{ opacity: 0, transform: 'translateY(10%) rotate(2deg)' }, { opacity: 1, transform: 'none' }], { duration: 353, easing: EASE });
    }
    setNames(i); renderBuy();
    if (!reduce) buy.firstElementChild.animate([{ opacity: .18, transform: 'translateY(7px)' }, { opacity: 1, transform: 'none' }], { duration: 382, easing: EASE });
    popPieces(i);
    const ic = $('#eyeIcon'); ic.style.rotate = ((parseFloat(ic.style.rotate) || 0) + dir * 90) + 'deg';
    $('#idx').textContent = `0${i + 1} / 05`;
    pickEls.forEach((p, k) => p.setAttribute('aria-pressed', k === i));
    hideToast();
    if (prev !== i) document.title = `${F[i].n} — Nibbo! · Ejemplo PairX`;
  }
  const step = d => setFlavour((cur + d + F.length) % F.length, d);

  /* ---------- aviso y caja que vuela ---------- */
  let tTimer, tHover = false;
  function hideToast() { clearTimeout(tTimer); toast.classList.remove('on'); }
  function showToast(html) {
    toast.innerHTML = html; toast.classList.add('on');
    const arm = ms => { clearTimeout(tTimer); tTimer = setTimeout(() => { if (!tHover) hideToast(); }, ms); };
    arm(4800);
    toast.onmouseenter = () => { tHover = true; clearTimeout(tTimer); };
    toast.onmouseleave = () => { tHover = false; arm(2100); };
  }
  function fly() {
    if (reduce) return;
    const t = $('.tools').getBoundingClientRect(), bx = $('#mybox').getBoundingClientRect();
    const fx = t.left + .72 * t.width - 18, fy = t.top - 28, tx = bx.right - 45, ty = bx.top - 11;
    const el = document.createElement('span'); el.className = 'foil f' + cur + ' fly'; document.body.append(el);
    el.animate([
      { transform: `translate(${fx}px,${fy}px) rotate(-14deg) scale(.6)`, opacity: 0 },
      { transform: `translate(${fx + 30}px,${fy - 41}px) rotate(-8deg) scale(1.17)`, opacity: 1, offset: .21 },
      { transform: `translate(${.44 * fx + .56 * tx}px,${ty + .18 * (fy - ty)}px) rotate(18deg) scale(.8)`, opacity: .95, offset: .65 },
      { transform: `translate(${tx}px,${ty}px) rotate(-18deg) scale(.36)`, opacity: 0 }], { duration: 635, easing: 'cubic-bezier(.35,.26,.28,1)' }).onfinish = () => el.remove();
  }
  function doAdd() {
    const f = F[cur]; if (f.out) return;
    if (!add(cur, qty)) { openDrawer('box'); return; }
    const n = qty; qty = 1; renderBuy(); renderCount(); bump(cntEl, 1.36, 385);
    if (filled() === box.length) { openDrawer('box'); return; }
    fly();
    showToast(`<span class="foil f${cur}"></span><span class="tx">Añadiste ${n} ${esc(f.n)}<small>${filled()} de ${box.length} en la caja</small></span><button class="ub" type="button" data-act="tundo">Deshacer</button><button class="vb" type="button" data-act="open" data-s="box">Ver caja</button>`);
  }

  /* ---------- cajón ---------- */
  const dr = $('#dr');
  const mkTrayHtml = (interactive) => {
    let h = '';
    box.forEach((x, i) => {
      const tip = (((i * 37) % 9) - 4) * 1.1;
      h += x === null ? (interactive ? `<button class="slot empty" type="button" data-act="slot" data-k="${i}" aria-label="Espacio ${i + 1} vacío, elegir barra">+</button>` : `<span class="slot empty"></span>`)
        : (interactive ? `<button class="slot" type="button" data-act="slot" data-k="${i}" aria-label="${esc(F[x].n)}, cambiar" style="--tip:${tip}deg;--k:${i}"><span class="foil f${x}"></span></button>` : `<span class="slot" style="--tip:${tip}deg"><span class="foil f${x}"></span></span>`);
    });
    return `<div class="carton"><div class="tray">${h}</div><div class="lip">✱ MANTENER FRÍO · Nibbo! · BARRA DE PROTEÍNA ✱</div></div>`;
  };
  const days = () => [0, 1, 2].map(i => { const d = new Date(); d.setDate(d.getDate() + 1 + i); d.setHours(12, 0, 0, 0); return d; });
  const dayName = (d, i) => i === 0 ? 'Mañana' : d.toLocaleDateString('es-CO', { weekday: 'long' }).replace(/^./, c => c.toUpperCase());
  const dayFull = d => d.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
  const closedM = () => new Date().getHours() >= 14 && dlv.day === 0;
  const subtotal = () => box.reduce((s, x) => s + (x === null ? 0 : F[x].p), 0);
  const winCost = () => WINS[dlv.win].p;
  function fixWin() { if (closedM() && dlv.win === 'm') dlv.win = 'e'; }
  const allergens = (ids) => { const has = new Set(), may = new Set(); ids.forEach(id => { F[id].has.forEach(a => has.add(a)); F[id].may.forEach(a => may.add(a)); }); has.forEach(a => may.delete(a)); return { has: [...has], may: [...may] }; };
  const present = () => counts().map((c, i) => c ? i : -1).filter(i => i >= 0);
  const list = a => a.join(', ');

  function coverSvg(k) {
    const T = (t, y, s, c, ls = 0) => `<text x="180" y="${y}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${s}" fill="${c}" letter-spacing="${ls}">${t}</text>`;
    if (k === 0) { let rays = ''; for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, b = (i + .5) / 22 * Math.PI * 2; rays += `<path d="M180 250L${180 + Math.cos(a) * 400} ${250 + Math.sin(a) * 400}L${180 + Math.cos(b) * 400} ${250 + Math.sin(b) * 400}Z" fill="#ea9cb0"/>`; }
      return `<svg viewBox="0 0 360 462"><rect width="360" height="462" fill="#f4b6c2"/>${rays}<circle cx="180" cy="250" r="96" fill="#d55575"/><rect x="132" y="228" width="96" height="44" rx="22" fill="#fff0e6" transform="rotate(-18 180 250)"/>${T('¡PARA TI!', 84, 70, '#3a1e1e')}<path d="M70 100q27-12 54 0t54 0 54 0 54 0" fill="none" stroke="#3a1e1e" stroke-width="4" stroke-linecap="round"/>${T('UN SNACK, MUCHO CARIÑO', 428, 20, '#3a1e1e', 1)}</svg>`; }
    if (k === 1) { let c = ''; for (let i = 0; i < 8; i++) c += `<rect x="${30 + (i * 83) % 300}" y="${40 + (i * 131) % 330}" width="26" height="10" rx="5" fill="${i % 2 ? '#fff' : '#d55575'}" transform="rotate(${i * 37} ${40 + (i * 83) % 300} ${40 + (i * 131) % 330})"/>`;
      return `<svg viewBox="0 0 360 462"><rect width="360" height="462" fill="#d9b8e8"/>${c}${T('FELIZ', 90, 70, '#3a1e1e')}${T('CUMPLE', 156, 70, '#3a1e1e')}<rect x="120" y="290" width="120" height="50" rx="25" fill="#d55575"/><rect x="176" y="236" width="8" height="48" fill="#fff"/><path d="M180 206q16 22 0 34q-16-12 0-34z" fill="#f6d38a"/>${T('PIDE UN DESEO, DA UN BOCADO', 420, 19, '#3a1e1e', 1)}</svg>`; }
    let w = ''; for (let i = 0; i < 7; i++) w += `<path d="M-10 ${40 + i * 62}q47-24 94 0t94 0 94 0 94 0" fill="none" stroke="#e8b45c" stroke-width="14"/>`;
    return `<svg viewBox="0 0 360 462"><rect width="360" height="462" fill="#f6d38a"/>${w}${T('UN GRAN', 70, 26, '#3a1e1e', 6)}${T('CRUJIENTE', 118, 50, '#3a1e1e')}<path d="M180 150l16 22 26-10 4 28 28 4-10 26 22 16-22 16 10 26-28 4-4 28-26-10-16 22-16-22-26 10-4-28-28-4 10-26-22-16 22-16-10-26 28-4 4-28 26 10z" fill="#3a1e1e"/>${T('GRACIAS', 262, 44, '#f6d38a')}${T('HECHO CON CARIÑO', 428, 20, '#3a1e1e', 2)}</svg>`;
  }

  const SHEETS = {
    menu: () => ({ t: 'Menú', h: ['flavours', 'story', 'delivery-info', 'box'].map((s, i) => `<button class="row big" type="button" data-act="open" data-s="${s}">${['Sabores', 'Nuestra historia', 'Entrega', 'Mi caja'][i]}</button>`).join('') }),
    flavours: () => ({ t: 'Sabores', h: `<p class="lead">Fruta de verdad. Un centro crocante. Un solo chasquido.</p>${F.map((f, i) => `<button class="row" type="button" data-act="flav" data-i="${i}"><span class="foil f${i}"></span><span class="t">${esc(f.n)}<small>${esc(f.coat)}${f.out ? ' · Agotado' : ''}</small></span><span class="pr">${money(f.p)}</span>${i === cur ? '<svg class="i"><use href="#i-check"/></svg>' : ''}</button>`).join('')}<p class="pg" style="font-weight:600;opacity:.8">Cada barra pesa 45 g. Mezcla 6, 12 o 18 en una misma caja.</p>` }),
    story: () => ({ t: 'Nuestra historia', h: `<div class="story"><span class="foil f1" style="left:22%;rotate:-14deg"></span><span class="foil f2" style="left:44%"></span><span class="foil f3" style="right:22%;rotate:14deg"></span><span class="wm">Nibbo!</span></div><h3 style="font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:30px;margin:0">Dos vecinas. Un horno.</h3><p class="pg">Ada y Remy se cansaron de barras que sabían a tiza. Una noche prendieron el horno de la casa y empezaron a probar.</p><p class="pg">Prensan cada tanda a mano en Envigado, con fruta real y proteína que se siente rica, no obligada.</p><p class="pg">Hoy siguen horneando en tandas pequeñas, para que cada barra llegue fresca y con ese chasquido.</p><div class="sig">Ada y Remy</div><button class="pill" type="button" style="height:52px;width:100%" data-act="flavs">Conoce los sabores</button>` }),
    'delivery-info': () => ({ t: 'Entrega', h: `<p class="lead">Frescas hasta tu puerta.</p><div class="card"><h4>Ventanas</h4>${Object.values(WINS).map(w => `<div class="ln"><span>${w.n} · ${w.h}</span><b>${money(w.p)}</b></div>`).join('')}</div><p class="pg">Pide antes de las 2:00 p. m. y recibe mañana en la mañana. Después de esa hora, mañana solo hay mensajero en la tarde.</p><button class="pill" type="button" style="height:52px;width:100%" data-act="open" data-s="box">Armar mi caja</button>` }),
    ing: p => { const f = F[p.i]; return { t: 'Ingredientes', h: `<div class="row" style="border:0"><span class="foil f${p.i}" style="width:44px"></span><span class="t"><b>${esc(f.n)}</b><small>${esc(f.coat)} · 45 g</small></span></div><div class="card"><h4>Ingredientes</h4>${esc(f.ing)}</div><div class="card"><h4>Alérgenos</h4><b>Contiene:</b> ${list(f.has)}.<br><b>Puede contener:</b> ${list(f.may)}.</div>${f.out ? `<div class="card" style="background:#ffe3a8"><b>Este sabor está agotado.</b> Te recomendamos ${esc(F[f.altId].n)}.<br><button class="lnk" type="button" data-act="flav" data-i="${f.altId}">Ver ${esc(F[f.altId].n)}</button></div>` : ''}` }; },
    'box-ing': () => { const ids = present(), a = allergens(ids); return { t: 'Ingredientes de la caja', h: ids.length ? `<div class="card"><h4>Alérgenos de la caja</h4><b>Contiene:</b> ${list(a.has)}.<br><b>Puede contener:</b> ${list(a.may) || 'nada más'}.</div>${ids.map(i => `<div class="card"><h4>${counts()[i]} × 45 g · ${esc(F[i].n)}</h4>${esc(F[i].ing)}</div>`).join('')}` : '<p class="lead">Aún no hay barras en la caja.</p>' }; },
    box: () => {
      const c = counts(), n = filled(), full = n === box.length;
      return { t: 'Mi caja', prog: '01 / 04', h: `<div style="display:flex;justify-content:space-between;align-items:center"><p class="lead" style="margin:4px 0">¿Cuánta hambre?</p><button class="lnk" type="button" data-act="undo" ${undoStack.length ? '' : 'disabled'}>Deshacer</button></div>
<div class="sizes">${SIZES.map((s, i) => `<button class="sz" type="button" data-act="size" data-n="${s}" aria-pressed="${box.length === s}"><b>${s}</b>barras<small>${i + 1} de cada una</small></button>`).join('')}</div>
${mkTrayHtml(true)}
<div class="pk"><span>${n} de ${box.length} en la caja</span>${full ? '<button class="lnk" type="button" data-act="mix">Remezclar</button>' : ''}</div>
<button class="row" type="button" data-act="open" data-s="box-ing"><span class="t">Ingredientes y alérgenos</span><b>+</b></button>
${F.map((f, i) => `<div class="sr-row"><span class="foil f${i}"></span><b>${esc(f.n)}${f.out ? ' <small style="font-weight:600;opacity:.7">· agotado</small>' : ''}<small style="display:block;font-weight:500;opacity:.7">${money(f.p)}</small></b><div class="mini"><button type="button" data-act="sm" data-i="${i}" aria-label="Quitar ${esc(f.n)}" ${c[i] ? '' : 'disabled'}><svg class="i"><use href="#i-minus"/></svg></button><span>${c[i]}</span><button type="button" data-act="sp" data-i="${i}" aria-label="Añadir ${esc(f.n)}" ${f.out || n >= 18 ? 'disabled' : ''}><svg class="i"><use href="#i-plus"/></svg></button></div></div>`).join('')}
<button class="row" type="button" data-act="goNote"><svg class="i"><use href="#i-note"/></svg><span class="t">Añadir una nota de regalo${note.text ? `<small>“${esc(note.text.slice(0, 40))}${note.text.length > 40 ? '…' : ''}”</small>` : ''}</span></button>
<div class="acts"><button class="lnk" type="button" data-act="close">Seguir mirando</button><button class="lnk" type="button" data-act="empty" ${n ? '' : 'disabled'}>Vaciar la caja</button></div>` };
    },
    pick: p => ({ t: box[p.k] === null ? 'Elige una barra' : 'Cambia una barra', h: `<p class="lead">Espacio ${p.k + 1} de ${box.length}</p>${F.map((f, i) => `<button class="row" type="button" data-act="setbar" data-k="${p.k}" data-i="${i}" ${f.out ? 'disabled style="opacity:.45"' : ''}><span class="foil f${i}"></span><span class="t">${esc(f.n)}<small>${esc(f.coat)}${f.out ? ' · Agotado' : ''}</small></span><span class="pr">${money(f.p)}</span>${box[p.k] === i ? '<svg class="i"><use href="#i-check"/></svg>' : ''}</button>`).join('')}${box[p.k] !== null ? `<button class="row" type="button" data-act="clearslot" data-k="${p.k}"><span class="t">Dejar el espacio vacío</span></button>` : ''}` }),
    smaller: p => { const out = []; const ids = box.filter(x => x !== null); ids.slice(p.n).forEach(x => out.push(x)); const g = {}; out.forEach(x => g[x] = (g[x] || 0) + 1); return { t: 'Caja más pequeña', h: `<p class="lead">Con ${p.n} barras se salen ${out.length}.</p><div class="card"><h4>Saldrían de la caja</h4>${Object.keys(g).map(i => `<div class="ln"><span>${esc(F[i].n)}</span><b>× ${g[i]}</b></div>`).join('')}</div><button class="pill" type="button" style="height:52px;width:100%;margin-top:10px" data-act="shrinkok" data-n="${p.n}">Pasar a ${p.n} barras</button><button class="lnk" type="button" style="display:block;margin:14px auto" data-act="back">Mantener como está</button>` }; },
    delivery: () => {
      fixWin(); const ds = days(), closed = closedM();
      return { t: 'Entrega', prog: '02 / 04', h: `<p class="lead">Frescas hasta tu puerta.</p><div class="days">${ds.map((d, i) => `<button class="day" type="button" data-act="day" data-i="${i}" aria-pressed="${dlv.day === i}">${dayName(d, i)}<small>${d.getDate()} ${d.toLocaleDateString('es-CO', { month: 'short' }).replace('.', '')}</small></button>`).join('')}</div>
<div class="card" style="margin:0 0 8px;font-size:13.5px">Pedidos antes de las 2:00 p. m. (hora local) salen mañana en la mañana.</div>
${closed ? '<div class="alert">La ventana de la mañana de mañana ya cerró. Elegimos la de la tarde por ti.</div>' : ''}
${Object.entries(WINS).map(([k, w]) => { const cl = k === 'm' && closed; return `<button class="opt ${cl ? 'closed' : ''}" type="button" role="radio" aria-checked="${dlv.win === k}" data-act="win" data-w="${k}" ${cl ? 'disabled' : ''}><span class="rd"></span><span class="t"><b>${w.n}</b><small>${w.h}${cl ? ' · Cerrado' : ''}</small></span><b>${money(w.p)}</b></button>`; }).join('')}
<h4 style="margin:18px 0 4px;font-size:13px;letter-spacing:.14em;text-transform:uppercase">¿Quién recibe?</h4>
${PEOPLE.map((p, i) => `<button class="opt" type="button" role="radio" aria-checked="${dlv.who === i}" data-act="who" data-i="${i}"><span class="rd"></span><span class="t"><b>${p.n}</b><small>${p.a}</small></span></button>`).join('')}` };
    },
    note: () => ({ t: 'Nota de regalo', prog: '03 / 04', h: `<p class="lead" style="margin-bottom:10px">Un mensaje escrito a mano, doblado dentro de la caja.</p><div class="covers">${COVERS.map((c, i) => `<button class="cvr" type="button" data-act="cover" data-i="${i}" aria-pressed="${note.cover === i}">${c}</button>`).join('')}</div>
<div class="noteWrap"><div class="paper ${note.open ? 'open' : ''}" id="paper"><div class="inside"><div class="msg" id="msg"></div></div><div class="cover">${coverSvg(note.cover)}</div></div></div>
<button class="lnk" type="button" data-act="toggleNote" style="display:block;margin:0 auto 12px">${note.open ? 'Doblar nota' : 'Abrir nota'}</button>
<label class="sr" for="nt">Mensaje</label><textarea class="nt" id="nt" maxlength="120" placeholder="Seis barras, seis pausas. ¡La primera en llegar a la alacena se la queda!">${esc(note.text)}</textarea>
<div class="cc"><span id="cc">${note.text.length}/120</span><span><button class="lnk" type="button" data-act="clearNote">Borrar</button> · <button class="lnk" type="button" data-act="undoNote">Deshacer</button></span></div>` }),
    review: () => { fixWin(); const sub = subtotal(), ds = days()[dlv.day], c = counts(), a = allergens(present()), p = PEOPLE[dlv.who], w = WINS[dlv.win]; return { t: 'Revisa tu pedido', prog: '04 / 04', h: `<p class="lead" style="margin-bottom:6px">Vista previa del pago</p><div class="card"><h4>Tu caja · ${filled()} barras</h4>${F.map((f, i) => c[i] ? `<div class="ln"><span>${c[i]} × ${esc(f.n)}</span><b>${money(c[i] * f.p)}</b></div>` : '').join('')}<div class="ln"><span>Envío · ${w.n}</span><b>${money(w.p)}</b></div><div class="ln tot"><span>Total</span><span>${money(sub + w.p)}</span></div></div><div class="card"><h4>Alérgenos</h4>Contiene: ${list(a.has)}. Puede contener: ${list(a.may) || 'nada más'}.</div><div class="card"><h4>Entrega <button class="lnk" type="button" data-act="open" data-s="delivery" style="float:right">Editar</button></h4>${dayFull(ds)}<br>${w.h} · ${w.n}<br>${p.n} · ${p.a}</div><div class="card"><h4>Nota <button class="lnk" type="button" data-act="open" data-s="note" style="float:right">Editar</button></h4>${note.text ? `“${esc(note.text)}” · ${COVERS[note.cover]}` : 'Sin nota de regalo.'}</div>` }; },
    done: () => { fixWin(); const sub = subtotal(), c = counts(), w = WINS[dlv.win], ds = days()[dlv.day]; return { t: 'Tu vista previa', h: `<svg class="stamp" viewBox="0 0 140 140" aria-hidden="true"><path fill="#d55575" d="M70 2l6 8 9-4 4 9 10-1 1 10 9 3-2 9 8 6-5 9 6 8-8 6 2 9-9 3-1 10-10-1-4 9-9-4-6 8-6-8-9 4-4-9-10 1-1-10-9-3 2-9-8-6 5-9-6-8 8-6-2-9 9-3 1-10 10 1 4-9 9 4z"/><path d="m42 72 19 19 38-40" fill="none" stroke="#fff8f3" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/></svg><h3 style="font-family:Anton,Impact,sans-serif;font-weight:400;text-transform:uppercase;font-size:36px;text-align:center;margin:0 0 6px">¡Vista previa lista!</h3><p class="pg" style="text-align:center;margin:0 0 6px">No se cobró ni se envió nada.</p>${mkTrayHtml(false)}<div class="card"><h4>Lista de empaque · ${filled()} barras</h4>${F.map((f, i) => c[i] ? `<div class="ln"><span>${c[i]} × ${esc(f.n)}</span><b>${money(c[i] * f.p)}</b></div>` : '').join('')}<div class="ln"><span>${dayFull(ds)} · ${w.h}</span><b>${money(w.p)}</b></div><div class="ln tot"><span>Total de la vista previa</span><span>${money(sub + w.p)}</span></div></div><div class="acts"><button class="lnk" type="button" data-act="editprev">Editar vista previa</button><button class="lnk" type="button" data-act="close">Listo</button></div>` }; }
  };

  function footer(s) {
    const n = filled(), full = n === box.length;
    switch (s) {
      case 'box': return `<button class="pill" type="button" data-act="${n === 0 ? 'mix' : full ? 'goDel' : 'mix'}">${n === 0 ? 'Llenar con una mezcla' : full ? 'Entrega →' : `Mezclar ${box.length - n} barras`}${n ? `<i>${money(subtotal())}</i>` : ''}</button><small>Vista previa local · No se cobra ni se envía nada</small>`;
      case 'delivery': return `<button class="pill" type="button" data-act="${stack.fromNav ? 'saveDel' : 'goNote'}">Entrega ${money(winCost())} <i>${stack.fromNav ? 'Guardar ✓' : 'Nota de regalo →'}</i></button><small>Vista previa local · No se cobra ni se envía nada</small>`;
      case 'note': return `<button class="pill" type="button" data-act="goReview">Revisar pedido <i>→</i></button><small>Vista previa local · No se cobra ni se envía nada</small>`;
      case 'review': return `<button class="pill" type="button" data-act="finish">Total ${money(subtotal() + winCost())} <i>Terminar vista previa ✓</i></button><small>Vista previa local · No se cobra ni se envía nada</small>`;
      default: return '';
    }
  }

  const prevScroll = new Map();
  function render(dirn) {
    const top = stack[stack.length - 1]; if (!top) return;
    const sh = SHEETS[top.s](top.p || {});
    dr.innerHTML = `<div class="dh">${stack.length > 1 ? '<button class="rnd" type="button" data-act="back" aria-label="Volver"><svg class="i"><use href="#i-back"/></svg></button>' : ''}<h2 id="drT">${esc(sh.t)}</h2>${sh.prog ? `<span class="prog">${sh.prog}</span>` : ''}<button class="rnd" type="button" data-act="close" aria-label="Cerrar"><svg class="i"><use href="#i-close"/></svg></button></div><div class="pane ${dirn || ''}" id="pane">${sh.h}</div>${footer(top.s) ? `<div class="df">${footer(top.s)}</div>` : ''}`;
    const pane = $('#pane'); if (dirn !== 'keep') pane.scrollTop = prevScroll.get(top.s) || 0;
    if (top.s === 'note') { fitMsg(); const nt = $('#nt'); nt.addEventListener('input', () => { note.text = nt.value; $('#cc').textContent = note.text.length + '/120'; if (!note.open) toggleNote(true); fitMsg(); }); }
  }
  function fitMsg() {
    const m = $('#msg'); if (!m) return; m.textContent = note.text || 'Tu mensaje va aquí.'; const box_ = m.parentElement;
    let s = Math.min(24, Math.max(16, ($('#paper').offsetWidth || 160) * .147)); m.style.fontSize = s + 'px';
    while (s > 9 && m.scrollHeight > box_.clientHeight - 2 * parseFloat(getComputedStyle(box_).paddingTop)) { s--; m.style.fontSize = s + 'px'; }
    m.style.opacity = note.text ? 1 : .45;
  }
  function toggleNote(on) { note.open = on === true ? true : !note.open; const p = $('#paper'); if (p) p.classList.toggle('open', note.open); const b = $('[data-act=toggleNote]'); if (b) b.textContent = note.open ? 'Doblar nota' : 'Abrir nota'; }
  function openDrawer(s, p, fromNav) {
    if (!dr.open) { opener = document.activeElement; stack.length = 0; stack.fromNav = !!fromNav; dr.showModal(); }
    push(s, p);
  }
  function push(s, p) { const t = stack[stack.length - 1]; if (t) prevScroll.set(t.s, $('#pane') ? $('#pane').scrollTop : 0); stack.push({ s, p }); render('slide'); }
  function back() { if (stack.length < 2) return closeDrawer(); stack.pop(); render('back'); }
  function closeDrawer() { if (dr.open) dr.close(); }
  dr.addEventListener('close', () => { stack.length = 0; if (opener && opener.focus) opener.focus({ preventScroll: true }); renderBuy(); renderCount(); });
  dr.addEventListener('cancel', e => { if (stack.length > 1) { e.preventDefault(); back(); } });
  dr.addEventListener('click', e => { if (e.target === dr) closeDrawer(); });
  const refresh = () => { renderCount(); renderBuy(); render('keep'); };
  const bumpCount = () => bump(cntEl, 1.32, 280);

  /* ---------- clics ---------- */
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const a = el.dataset.act, i = +el.dataset.i, k = +el.dataset.k;
    switch (a) {
      case 'home': closeDrawer(); break;
      case 'open': if (el.dataset.s === 'delivery' && !dr.open) openDrawer('delivery', null, true); else { if (el.closest('.toast')) hideToast(); if (dr.open) push(el.dataset.s, { i: +el.dataset.i }); else openDrawer(el.dataset.s, { i: +el.dataset.i }); } break;
      case 'close': closeDrawer(); break;
      case 'back': back(); break;
      case 'prev': step(-1); break;
      case 'next': step(1); break;
      case 'pick': setFlavour(i, i >= cur ? 1 : -1); break;
      case 'qp': qty = Math.min(qty + 1, 18 - filled()); renderBuy(); break;
      case 'qm': qty = Math.max(1, qty - 1); renderBuy(); break;
      case 'add': doAdd(); break;
      case 'alt': setFlavour(F[cur].altId, 1); break;
      case 'tundo': { const l = undo(); hideToast(); renderCount(); renderBuy(); bumpCount(); break; }
      case 'flav': closeDrawer(); setFlavour(i, i >= cur ? 1 : -1, true); break;
      case 'flavs': stack.length = 0; push('flavours'); break;
      case 'undo': undo(); refresh(); bumpCount(); break;
      case 'size': { const n = +el.dataset.n; if (n < filled()) push('smaller', { n }); else { resize(n); refresh(); } break; }
      case 'shrinkok': resize(+el.dataset.n); stack.pop(); refresh(); break;
      case 'slot': push('pick', { k }); break;
      case 'setbar': replace(k, i); stack.pop(); refresh(); break;
      case 'clearslot': snap('Quitaste una barra'); box[k] = null; stack.pop(); refresh(); break;
      case 'sm': removeOne(i); refresh(); bumpCount(); break;
      case 'sp': if (!add(i, 1)) break; refresh(); bumpCount(); break;
      case 'mix': mix(); refresh(); break;
      case 'empty': emptyBox(); refresh(); break;
      case 'goDel': push('delivery'); break;
      case 'goNote': push('note'); break;
      case 'goReview': push('review'); break;
      case 'day': dlv.day = i; render('keep'); break;
      case 'win': dlv.win = el.dataset.w; render('keep'); break;
      case 'who': dlv.who = i; render('keep'); break;
      case 'saveDel': closeDrawer(); showToast('<span class="tx">Entrega guardada<small>Vista previa local</small></span>'); break;
      case 'cover': note.cover = i; note.open = false; render('keep'); break;
      case 'toggleNote': toggleNote(); fitMsg(); break;
      case 'clearNote': snapNote.push(note.text); note.text = ''; $('#nt').value = ''; $('#cc').textContent = '0/120'; fitMsg(); break;
      case 'undoNote': if (snapNote.length) { note.text = snapNote.pop(); $('#nt').value = note.text; $('#cc').textContent = note.text.length + '/120'; fitMsg(); } break;
      case 'finish': push('done'); break;
      case 'editprev': stack.length = 0; push('box'); break;
    }
  });
  const snapNote = [];
  addEventListener('keydown', e => {
    if (dr.open || e.target.closest('input,textarea,select')) return;
    if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'Escape') hideToast();
  });

  /* deslizar y rueda para cambiar de sabor */
  let sx = 0, sy = 0;
  const frame = $('#frame');
  frame.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; });
  frame.addEventListener('pointerup', e => { if (e.target.closest('button,a,input')) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > Math.max(45, 1.65 * Math.abs(dy))) step(dx < 0 ? 1 : -1); });
  let run = [], lastEv = 0, armed = true, lastStep = 0, queued = 0, lastD = 0;
  function request(dir) {
    const now = performance.now();
    if (now - lastStep >= 1100) { lastStep = now; step(dir); }
    else if (!queued) { queued = dir; setTimeout(() => { const q = queued; queued = 0; lastStep = performance.now(); step(q); }, 1100 - (now - lastStep)); }
  }
  addEventListener('wheel', e => {
    if (dr.open || e.ctrlKey || e.target.closest('dialog')) return;
    const stacked = matchMedia('(max-width:819px),(max-aspect-ratio:1/1)').matches;
    if (stacked && document.documentElement.scrollHeight - innerHeight > 60) return;
    e.preventDefault();
    const m = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1;
    let d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX; const dir = d > 0 ? 1 : -1; d = Math.abs(d) * m;
    const now = performance.now();
    if (now - lastEv > 180) { run = []; armed = true; }
    lastEv = now;
    if (d < .97 * lastD) armed = true; lastD = d;
    const prev4 = run.slice(-4), avg = prev4.length ? prev4.reduce((s, v) => s + v, 0) / prev4.length : 0;
    run.push(d);
    if (armed && (run.length === 1 || d > 1.35 * avg + 2)) { request(dir); armed = false; }
    else if (run.length >= 3 && d >= .98 * avg && d >= 8 && now - lastStep >= 1100) request(dir);
  }, { passive: false });

  /* ---------- inicio ---------- */
  document.documentElement.style.setProperty('--bg', F[0].bg);
  stage.style.setProperty('--c', F[0].c);
  setNames(0); renderBuy(); renderCount();
  bursts[0].img.addEventListener('load', () => ensureSplit(0, true), { once: true });
  if (bursts[0].img.complete) ensureSplit(0, true);
  [1, 2, 3, 4].forEach(i => ensureSplit(i, false));
  fixWin();
  window.__fit = { get box() { return box; }, F };
})();
