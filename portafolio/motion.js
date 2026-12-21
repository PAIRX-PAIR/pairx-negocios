/* Portada que avanza con el scroll, dibujada en canvas (sin fotos).
   <section class="mv" data-mv="revoluciones|florecer|pestanas|palabras" data-pasos="uno|dos|tres"> */
(function () {
  var s = document.querySelector(".mv");
  if (!s) return;
  var kind = s.dataset.mv, cv = s.querySelector("canvas"), x = cv.getContext("2d");
  var paso = s.querySelector(".mv-paso"), pasos = (s.dataset.pasos || "").split("|");
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, p = quieto ? 1 : 0, meta = p, corriendo = false, TAU = Math.PI * 2;
  var css = getComputedStyle(s), v = function (n) { return css.getPropertyValue(n).trim(); };
  var C1 = v("--mv-1"), C2 = v("--mv-2"), C3 = v("--mv-3");
  function lim(a) { return a < 0 ? 0 : a > 1 ? 1 : a; }
  function suave(a) { a = lim(a); return a * a * (3 - 2 * a); }
  function az(i) { var n = Math.sin(i * 127.1) * 43758.5453; return n - Math.floor(n); }

  function revoluciones() {
    var cx = W / 2, cy = H * 0.56, R = Math.min(W * 0.44, H * 0.4), a0 = Math.PI * 0.75, a1 = Math.PI * 2.25;
    var rpm = suave(p * 1.15), a = a0 + (a1 - a0) * rpm, i;
    x.save(); x.font = "900 " + Math.round(H * 0.17) + "px Anton, Impact, sans-serif"; x.textBaseline = "top";
    x.lineWidth = 1.5; x.strokeStyle = C3; x.globalAlpha = 0.22;
    var t = "PRECIO · FOTOS · APROBACIÓN · LLAVE · ";
    var an = x.measureText(t).width;
    for (i = -1; i < 3; i++) { x.strokeText(t, i * an - p * an, H * 0.02); x.strokeText(t, i * an + p * an - an, H * 0.82); }
    x.restore();
    x.lineCap = "butt"; x.lineWidth = R * 0.1;
    x.strokeStyle = C3; x.globalAlpha = 0.16; x.beginPath(); x.arc(cx, cy, R, a0, a1); x.stroke(); x.globalAlpha = 1;
    var g = x.createLinearGradient(cx - R, cy, cx + R, cy); g.addColorStop(0, C2); g.addColorStop(1, C1);
    x.strokeStyle = g; x.beginPath(); x.arc(cx, cy, R, a0, a); x.stroke();
    for (i = 0; i <= 40; i++) {
      var k = a0 + (a1 - a0) * i / 40, grande = i % 5 === 0;
      x.strokeStyle = k <= a ? C1 : C3; x.globalAlpha = k <= a ? 1 : 0.45; x.lineWidth = grande ? 4 : 1.5;
      x.beginPath(); x.moveTo(cx + Math.cos(k) * R * 0.88, cy + Math.sin(k) * R * 0.88);
      x.lineTo(cx + Math.cos(k) * R * (grande ? 0.72 : 0.8), cy + Math.sin(k) * R * (grande ? 0.72 : 0.8)); x.stroke();
      if (grande) { x.fillStyle = C3; x.font = "700 " + R * 0.09 + "px ui-monospace, monospace"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(i / 5, cx + Math.cos(k) * R * 0.6, cy + Math.sin(k) * R * 0.6); }
    }
    x.globalAlpha = 1; x.save(); x.translate(cx, cy); x.rotate(a); x.shadowColor = C1; x.shadowBlur = 22; x.fillStyle = C1;
    x.beginPath(); x.moveTo(-R * 0.12, -R * 0.03); x.lineTo(R * 0.86, 0); x.lineTo(-R * 0.12, R * 0.03); x.fill(); x.restore();
    x.fillStyle = "#0b1622"; x.beginPath(); x.arc(cx, cy, R * 0.09, 0, TAU); x.fill(); x.lineWidth = 3; x.strokeStyle = C1; x.stroke();
  }

  function petalo(largo, ancho, c0, c1) {
    var g = x.createLinearGradient(0, 0, largo, 0); g.addColorStop(0, c0); g.addColorStop(1, c1);
    x.fillStyle = g; x.beginPath(); x.moveTo(0, 0);
    x.bezierCurveTo(largo * 0.25, -ancho, largo * 0.85, -ancho * 0.85, largo, 0);
    x.bezierCurveTo(largo * 0.85, ancho * 0.85, largo * 0.25, ancho, 0, 0); x.fill();
  }
  function flor(cx, cy, R, abre, c0, c1, semilla) {
    var capas = 7, c, i;
    for (c = 0; c < capas; c++) {
      var t = c / (capas - 1), n = 15 - c, o = suave(abre * 1.6 - t * 0.55);
      var largo = R * (1 - t * 0.72) * (0.34 + 0.66 * o);
      for (i = 0; i < n; i++) {
        x.save(); x.translate(cx, cy);
        x.rotate(i / n * TAU + c * 0.47 + semilla + (1 - o) * 1.4 + abre * 0.35);
        x.shadowColor = "rgba(40,10,20,.28)"; x.shadowBlur = 9; x.globalAlpha = 0.95;
        petalo(largo, largo * (0.2 + 0.1 * t) * (0.55 + 0.45 * o), c0, c1);
        x.restore();
      }
    }
    for (i = 0; i < 70; i++) {
      var rr = Math.sqrt(i / 70) * R * 0.13, an = i * 2.39996;
      x.fillStyle = i % 3 ? C3 : "#7a4a12"; x.beginPath(); x.arc(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, R * 0.014, 0, TAU); x.fill();
    }
  }
  function florecer() {
    var m = Math.min(W, H), i;
    flor(W * 0.2, H * 0.24, m * 0.22, lim(p * 1.3 - 0.2), "#7d1f3d", "#f0a9bd", 1);
    flor(W * 0.82, H * 0.76, m * 0.26, lim(p * 1.3 - 0.3), "#b9700f", "#f8d67a", 2);
    flor(W * 0.55, H * 0.48, m * 0.42, 0.38 + p * 0.62, C2, C1, 0);
    for (i = 0; i < 26; i++) {
      var caida = (az(i) + p * (0.6 + az(i + 9))) % 1;
      x.save(); x.translate(az(i + 3) * W + Math.sin(caida * 9 + i) * 24, caida * H); x.rotate(caida * 7 + i);
      x.globalAlpha = 0.75 * suave(p * 3); petalo(m * 0.04, m * 0.014, C2, C1); x.restore();
    }
  }

  function pestanas() {
    var e = p * 2, tramo = Math.min(1, Math.floor(e)), f = suave((e - tramo - 0.3) / 0.4);
    var E = [{ n: 62, l: 0.8, g: 1, ab: 1 }, { n: 104, l: 0.98, g: 1, ab: 2 }, { n: 170, l: 1.14, g: 0.85, ab: 3 }];
    var A = E[tramo], B = E[tramo + 1] || A, mez = function (k) { return A[k] + (B[k] - A[k]) * f; };
    var n = Math.round(mez("n")), L = mez("l"), ab = Math.round(mez("ab")), cx = W / 2, cy = H * 0.5, w = Math.min(W * 0.86, H * 1.35), i, j;
    function q(t) { var u = 1 - t; return [u * u * (cx - w / 2) + 2 * u * t * cx + t * t * (cx + w / 2), u * u * cy + 2 * u * t * (cy + w * 0.3) + t * t * (cy - w * 0.04)]; }
    x.strokeStyle = C1; x.lineCap = "round";
    x.globalAlpha = 0.28; x.lineWidth = 2; x.beginPath(); x.moveTo(cx - w / 2, cy); x.quadraticCurveTo(cx, cy - w * 0.22, cx + w / 2, cy - w * 0.04); x.stroke();
    for (i = 0; i < n; i++) {
      var t = 0.04 + 0.92 * (i + az(i) * 0.7) / n, o = q(t);
      var largo = w * 0.15 * L * (0.45 + 0.75 * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.06))) * (0.8 + 0.35 * az(i + 7));
      for (j = 0; j < (ab > 1 && i % 2 === 0 ? ab : 1); j++) {
        var dir = Math.PI / 2 + (0.5 - t) * 1.25 + (j - (ab - 1) / 2) * 0.1;
        var ex = o[0] + Math.cos(dir) * largo, ey = o[1] + Math.sin(dir) * largo;
        var mx = o[0] + Math.cos(dir + 0.12) * largo * 0.55, my = o[1] + Math.sin(dir + 0.12) * largo * 0.75;
        x.globalAlpha = j ? 0.6 : 0.92; x.lineWidth = Math.max(0.8, w * 0.0042 * mez("g"));
        x.beginPath(); x.moveTo(o[0], o[1]); x.quadraticCurveTo(mx, my, ex, ey - largo * 0.34); x.stroke();
      }
    }
    x.globalAlpha = 1; x.lineWidth = w * 0.018; x.beginPath(); x.moveTo(cx - w / 2, cy); x.quadraticCurveTo(cx, cy + w * 0.3, cx + w / 2, cy - w * 0.04); x.stroke();
  }

  function palabras() {
    var ws = ["Sin", "afán.", "Sin", "miedo.", "Con", "plan", "claro."], tam = Math.min(W * 0.17, H * 0.15), i;
    var filas = [[0, 1], [2, 3], [4, 5, 6]];
    for (i = 0; i < 3; i++) {
      var r = H * (0.3 + i * 0.22), rad = Math.min(W, H) * (0.16 + 0.05 * i);
      var bx = W * (0.2 + 0.3 * i) + Math.sin(p * 4 + i) * 40, by = r - p * 60 * (i + 1) + 60;
      var g = x.createRadialGradient(bx - rad * 0.3, by - rad * 0.3, rad * 0.1, bx, by, rad); g.addColorStop(0, "rgba(255,255,255,.55)"); g.addColorStop(1, C2);
      x.globalAlpha = 0.16; x.fillStyle = g; x.beginPath(); x.arc(bx, by, rad, 0, TAU); x.fill();
    }
    x.globalAlpha = 1; x.textBaseline = "middle"; x.textAlign = "left";
    x.font = "600 " + tam + "px 'Instrument Sans', system-ui, sans-serif";
    filas.forEach(function (fila, f) {
      var sep = tam * 0.28, total = fila.reduce(function (a, k) { return a + x.measureText(ws[k]).width; }, 0) + sep * (fila.length - 1);
      var esc = Math.min(1, W * 0.94 / total), px = (W - total * esc) / 2, y = H * 0.27 + f * tam * 1.25;
      fila.forEach(function (k) {
        var an = x.measureText(ws[k]).width, on = suave(p * 8.2 - k);
        x.save(); x.translate(px, y + (1 - on) * 14); x.scale(esc, 1);
        x.fillStyle = C3; x.globalAlpha = 0.16; x.fillText(ws[k], 0, 0);
        x.globalAlpha = 1; x.beginPath(); x.rect(0, -tam, an * on, tam * 2); x.clip(); x.fillStyle = k === 6 ? C1 : C3; x.fillText(ws[k], 0, 0);
        x.restore(); px += (an + sep) * esc;
      });
    });
  }

  var DIBUJO = { revoluciones: revoluciones, florecer: florecer, pestanas: pestanas, palabras: palabras }[kind];
  function pintar() {
    x.clearRect(0, 0, W, H); DIBUJO();
    if (paso) { var t = pasos[Math.min(pasos.length - 1, Math.floor(p * pasos.length))]; if (paso.textContent !== t) paso.textContent = t; }
  }
  function medir() {
    var d = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight;
    if (!W || !H) return; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); leer(); p = meta; pintar();
  }
  function leer() {
    if (quieto) { meta = 1; return; }
    var r = s.getBoundingClientRect(); meta = lim(-r.top / Math.max(1, r.height - innerHeight) * 1.12);
  }
  function andar() {
    p += (meta - p) * 0.2;
    if (Math.abs(meta - p) < 0.002) { p = meta; corriendo = false; }
    pintar(); if (corriendo) requestAnimationFrame(andar);
  }
  addEventListener("scroll", function () { leer(); if (!corriendo) { corriendo = true; requestAnimationFrame(andar); } }, { passive: true });
  addEventListener("resize", medir);
  medir(); if (document.fonts) document.fonts.ready.then(pintar);
})();
