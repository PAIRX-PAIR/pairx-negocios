/* PairX v3: selectores de celular, puntos del carrusel y barra inferior */
(function () {
  "use strict";
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var raton = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var celular = matchMedia("(max-width:900px)");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Selector segmentado: un plan o una app a la vez en celular ---------- */
  function segmento(caja, nombres, inicial, alElegir) {
    if (!caja) return null;
    var pulgar = document.createElement("i"); pulgar.setAttribute("aria-hidden", "true"); caja.appendChild(pulgar);
    var botones = nombres.map(function (n, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = n;
      b.addEventListener("click", function () { alElegir(i); marcar(i); });
      caja.appendChild(b); return b;
    });
    var k = -1;
    function marcar(i) {
      if (i === k) return;
      if (k > -1) { pulgar.classList.remove("stretch"); void pulgar.offsetWidth; pulgar.classList.add("stretch"); }
      k = i; pulgar.style.setProperty("--k", i);
      botones.forEach(function (b, j) { b.setAttribute("aria-pressed", j === i); });
    }
    marcar(inicial);
    return marcar;
  }
  var tarjetas = $$("#qplans .pcard"), radios = $$("#qplans input");
  var elegido = function () { return radios.findIndex(function (r) { return r.checked; }); };
  var marcarPlan = segmento($("#segPlan"), tarjetas.map(function (c) { return $("h3", c).textContent; }), elegido(), function (i) { radios[i].click(); });
  $("#qplans").addEventListener("change", function () { marcarPlan(elegido()); });
  /* el cotizador también cambia el plan por código (combo): se sincroniza con cada clic */
  document.addEventListener("click", function () { setTimeout(function () { marcarPlan(elegido()); }); });
  tarjetas.forEach(function (c) {
    var a = document.createElement("a");
    a.className = "btn btn-wa pcard-go"; a.target = "_blank"; a.rel = "noopener";
    a.href = $("#qSend").href; a.textContent = "Pedir plan " + $("h3", c).textContent;
    a.addEventListener("click", function (e) { e.stopPropagation(); a.href = $("#qSend").href; });
    c.insertBefore(a, $(".pcard-feat", c));
  });
  var apps = $$(".suite-card");
  function verApp(i) { apps.forEach(function (c, j) { c.classList.toggle("ver", j === i); if (j === i) c.classList.add("in"); }); }
  verApp(0);
  segmento($("#segApp"), apps.map(function (c) { return $("h3", c).textContent; }), 0, verApp);
  if (celular.matches) { var q = $(".qmant"); if (q) q.open = false; }

  /* ---------- Puntos del carrusel "Qué incluye" ---------- */
  (function () {
    var c = $("#rows"); if (!c) return;
    var items = $$(".row", c), d = document.createElement("div"), pend = false;
    d.className = "dots"; d.setAttribute("aria-hidden", "true");
    items.forEach(function () { d.appendChild(document.createElement("i")); });
    c.after(d);
    c.tabIndex = 0; c.setAttribute("role", "region"); c.setAttribute("aria-label", "Lo que incluye tu página");
    function marcar() {
      pend = false;
      var max = c.scrollWidth - c.clientWidth, k = max > 0 ? Math.round(c.scrollLeft / max * (items.length - 1)) : 0;
      $$("i", d).forEach(function (p, i) { p.classList.toggle("on", i === k); });
    }
    c.addEventListener("scroll", function () { if (!pend) { pend = true; requestAnimationFrame(marcar); } }, { passive: true });
    marcar();
  })();

  /* ---------- Pestaña activa en la barra inferior ---------- */
  if ("IntersectionObserver" in window) {
    var tabs = $$("#stick .tab[href^='#']");
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var t = tabs.find(function (a) { return a.hash === "#" + e.target.id; });
        if (e.isIntersecting) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current");
      });
    }, { rootMargin: "-45% 0px -54% 0px" });
    tabs.forEach(function (a) { var s = $(a.hash); if (s) io.observe(s); });
  }
})();

/* los bloques plegados se abren solos cuando un enlace lleva a ellos */
document.addEventListener("click", function (e) {
  var a = e.target.closest('a[href="#app"],a[href="#cotiza"][data-combo],.buy-nota a');
  if (!a) return;
  var f = document.getElementById(a.getAttribute("href") === "#app" ? "fold-apps" : "fold-extras");
  if (f) f.open = true;
}, true);
if (location.hash === "#app") { var fa = document.getElementById("fold-apps"); if (fa) fa.open = true; }
