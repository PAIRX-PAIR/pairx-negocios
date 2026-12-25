/* PairX: la demo se usa por módulos, sin scroll. Cada sección es una pantalla y lo que no cabe va por páginas. */
(function () {
  function escenas(enPortada) {
    var max = function () { return Math.max(0, document.documentElement.scrollHeight - innerHeight); };
    if (max() < innerHeight * 0.35) return null;
    var n = Math.max(2, Math.min(5, Math.round(max() / innerHeight) + 1)), i = 0;
    var activa = function () { return !enPortada || enPortada(); };
    var css = document.createElement("style");
    css.textContent = "html{overflow:hidden!important;overscroll-behavior:none}body{overflow:visible!important}" +
      ".mx-pasos[hidden]{display:none}.mx-pasos{position:fixed;z-index:60;right:6px;top:50%;translate:0 -50%;display:flex;flex-direction:column;align-items:center;gap:2px;padding:4px;border-radius:99px;background:rgba(20,20,20,.62);color:#fff;backdrop-filter:blur(8px)}" +
      ".mx-pasos button{font:700 18px system-ui;width:30px;height:30px;border:0;background:none;color:inherit;cursor:pointer;border-radius:50%}.mx-pasos i{font:700 11px system-ui;font-style:normal}";
    document.head.appendChild(css);
    var nav = document.createElement("div");
    nav.className = "mx-pasos";
    nav.setAttribute("role", "group"); nav.setAttribute("aria-label", "Escenas"); nav.style.cssText = "left:auto;width:auto;height:auto;margin:0";
    nav.innerHTML = '<button type="button" data-d="-1" aria-label="Escena anterior">↑</button><i></i><button type="button" data-d="1" aria-label="Escena siguiente">↓</button>';
    document.body.append(nav);
    function ir(k) { if (!activa()) return; i = Math.max(0, Math.min(n - 1, k)); nav.querySelector("i").textContent = (i + 1) + "/" + n; window.scrollTo({ top: max() * i / (n - 1), behavior: "smooth" }); }
    nav.onclick = function (e) { var b = e.target.closest("[data-d]"); if (b) ir(i + +b.dataset.d); };
    var y = null;
    addEventListener("touchstart", function (e) { y = e.target.closest("dialog,button,input,select,a,nav") ? null : e.touches[0].clientY; }, { passive: true });
    addEventListener("touchend", function (e) { if (y !== null) { var d = y - e.changedTouches[0].clientY; if (Math.abs(d) > 50) ir(i + (d > 0 ? 1 : -1)); } y = null; }, { passive: true });
    var quieto = 0;
    addEventListener("wheel", function (e) { if (e.target.closest("dialog") || Date.now() < quieto) return; quieto = Date.now() + 700; ir(i + (e.deltaY > 0 ? 1 : -1)); }, { passive: true });
    addEventListener("keydown", function (e) { if (e.key === "ArrowDown" || e.key === "PageDown") ir(i + 1); if (e.key === "ArrowUp" || e.key === "PageUp") ir(i - 1); });
    if (!enPortada) {
      var mas = document.createElement("div");
      mas.className = "mx-sigue"; mas.setAttribute("role", "button"); mas.tabIndex = 0;
      mas.style.cssText = "position:fixed;z-index:60;left:50%;translate:-50% 0;bottom:14px;padding:11px 20px;border-radius:99px;background:rgba(10,12,16,.8);color:#fff;font:700 14px system-ui,sans-serif;cursor:pointer;white-space:nowrap";
      mas.onclick = function () { ir(i >= n - 1 ? 0 : i + 1); texto(); };
      var texto = function () { setTimeout(function () { mas.textContent = i >= n - 1 ? "Volver al inicio ↺" : "Ver más ↓"; }, 0); };
      addEventListener("scroll", texto, { passive: true });
      if (!/[?&]preview/.test(location.search)) document.body.appendChild(mas);
      texto();
    }
    ir(0);
    window.PairxEscenas = { total: n, ir: ir };
    return { ver: function (si) { nav.hidden = !si; if (si) ir(0); } };
  }
  function arrancar() {
    if (/[?&]preview/.test(location.search)) document.documentElement.classList.add("mx-foto");
    var B = document.body;
    var bloques = [].slice.call(document.querySelectorAll("section, footer"))
      .filter(function (e) { return !e.closest("dialog, aside") && !e.parentElement.closest("section, footer") && e.textContent.trim().length > 0 && getComputedStyle(e).position !== "fixed"; });
    var p1 = document.querySelector("body > main > :first-child");
    if (p1 && bloques.indexOf(p1) < 0 && p1.tagName !== "HEADER" && !p1.querySelector("section") && p1.offsetHeight > 300) bloques.unshift(p1);
    /* las cintas decorativas no son una pantalla */
    bloques = bloques.filter(function (b, i) { var cinta = i && b.offsetHeight < 120 && !b.querySelector("h2,h3,form,a"); if (cinta) b.style.display = "none"; return !cinta; });
    var demo = (location.pathname.match(/portafolio\/([^\/]+)/) || [])[1];
    var mas = document.querySelector("body > section.mas"), principal = document.querySelector("body > main");
    if (mas && principal && bloques.filter(function (b) { return b !== mas && b.tagName !== "FOOTER"; }).length < 2) bloques = [principal, mas];
    if (bloques.length < 2) { escenas(); return; }

    var css = document.createElement("style");
    css.textContent =
      "html{overflow:hidden!important;overscroll-behavior:none}body{overflow:visible!important}" +
      ".mx-b{position:fixed!important;left:0!important;right:0!important;top:var(--mx-top)!important;bottom:var(--mx-dock)!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding-top:10px!important;padding-bottom:52px!important;overflow:hidden!important;z-index:30;transform:none!important}" +
      ".mx-off,.mx-b.mx-oculto{display:none!important}" +
      ".mx-b.mx-activo{animation:mx-in .3s ease}@keyframes mx-in{from{opacity:0;translate:20px 0}}" +
      ".mx-b.mx-activo .reveal,.mx-b.mx-activo [data-reveal]{opacity:1!important;transform:none!important}" +
      ".mx-dock{position:fixed;left:0;right:0;bottom:0;height:var(--mx-dock);z-index:40;display:flex;justify-content:center;gap:4px;padding:6px 8px;box-sizing:border-box;background:var(--mx-bg);color:var(--mx-fg);border-top:1px solid color-mix(in srgb,var(--mx-fg) 18%,transparent)}" +
      ".mx-dock button,.mx-sub button,.mx-pag button{font:inherit;cursor:pointer;color:inherit;background:none;border:0}" +
      ".mx-dock button{flex:1;max-width:150px;min-width:0;border-radius:14px;padding:0 1px;margin:0;width:auto;min-height:0;letter-spacing:0;text-transform:none;font-size:11px!important;font-weight:700;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
      ".mx-dock button[aria-selected=true],.mx-sub button[aria-selected=true]{background:var(--mx-fg);color:var(--mx-bg)}" +
      ".mx-sub,.mx-pag{position:fixed;z-index:41;left:50%;translate:-50% 0;display:flex;align-items:center;gap:4px;padding:4px;border-radius:99px;background:var(--mx-bg);color:var(--mx-fg);box-shadow:0 6px 20px rgba(0,0,0,.18);white-space:nowrap;max-width:96vw}" +
      ".mx-sub{top:calc(var(--mx-top) + 4px)}.mx-sub button{border-radius:99px;padding:5px 10px;font-size:12px;font-weight:700;max-width:30vw;overflow:hidden;text-overflow:ellipsis}" +
      ".mx-pag{bottom:calc(var(--mx-dock) + 6px);font-size:13px;font-weight:700;white-space:nowrap;max-width:calc(100vw - 16px)}.mx-pag button{min-width:34px;height:38px;font-size:22px}.mx-pag [data-d='1']{font-size:14px;font-weight:700;padding:0 16px;border-radius:99px;background:var(--mx-fg);color:var(--mx-bg)}.mx-pag [hidden],.mx-pag[hidden],.mx-sub[hidden]{display:none}.mx-foto .mx-pag{display:none}" +
      ".mx-consub{padding-top:52px!important}body:has(header [aria-expanded=true]) :is(.mx-pasos,.mx-sigue){display:none}";
    document.head.appendChild(css);

    /* nombres y grupos */
    function corto(t) { t = (t || "").replace(/\s+/g, " ").trim(); if (t.length <= 14) return t; var p = t.split(" "), r = p[0]; if (p[1] && (r + " " + p[1]).length <= 14) r += " " + p[1]; return r.slice(0, 14).replace(/[,.:]$/, ""); }
    function nombre(b) {
      if (b.tagName === "FOOTER") return "Más";
      var a = b.id && document.querySelector('header a[href="#' + b.id + '"], nav a[href="#' + b.id + '"]');
      if (a && a.textContent.trim() && a.textContent.trim().length < 24) return corto(a.textContent);
      var n = { info: "Info", visita: "Visítanos", catalogo: "Catálogo", agendar: "Agendar", cotizador: "Cotizar", precios: "Precios", servicios: "Servicios", historia: "Historia", horario: "Horario", turno: "Turno", pedido: "Pedido", contacto: "Contacto" }[b.id];
      if (n) return n;
      var h = b.querySelector("h1,h2,h3");
      return corto(h ? h.textContent : b.id || "Más");
    }
    var resto = bloques.slice(1), grupos = [[bloques[0]]], huecos = Math.min(4, resto.length);
    for (var g = 0; g < huecos; g++) grupos.push(resto.slice(Math.round(g * resto.length / huecos), Math.round((g + 1) * resto.length / huecos)));

    var sub = document.createElement("div"), pag = document.createElement("div"), dock = document.createElement("div");
    sub.className = "mx-sub"; pag.className = "mx-pag"; dock.className = "mx-dock";
    pag.innerHTML = '<button type="button" data-d="-1" aria-label="Anterior">‹</button><span></span><button type="button" data-d="1" aria-label="Siguiente">›</button>';
    var propios = {
      panaderia: ["Inicio", "Panadería", "Visítanos"],
      "tienda-fit": ["Inicio", "Más sabores"], zapateria: ["Inicio", "Catálogo"], belleza: ["Inicio", "Más mieles"], marca: ["Inicio", "Más gafas"],
      ropa: ["Inicio", "Colección", "Tienda", "Visítanos", "Más"],
      arquitectura: ["Inicio", "Obras", "Índice", "Proceso", "Contacto"],
      barberia: ["Inicio", "Historia", "Precios", "Turno", "Horario"],
      consultorio: ["Inicio", "Servicios", "Primera cita", "Visítanos", "Agendar"],
      floristeria: ["Inicio", "Ramos", "Fechas", "Visítanos", "Pedir"],
      gimnasio: ["Inicio", "Clases", "Horario", "Probar", "Más"],
      papeleria: ["Inicio", "Servicios", "Tarifas", "Nosotros", "Pedir"],
      peluqueria: ["Inicio", "Servicios", "Cuidados", "Reservar", "Horario"],
      taller: ["Inicio", "Cotizar", "Proceso", "Horario", "Cita"],
      tienda: ["Inicio", "Productos", "Vecinos", "Historia", "Visítanos"],
      veterinaria: ["Inicio", "Servicios", "Vacunas", "Agendar", "Más"]
    }[demo];
    dock.innerHTML = grupos.map(function (g, i) { return '<button type="button" data-g="' + i + '">' + ((propios && propios[i]) || (i ? nombre(g[0]) : "Inicio")) + "</button>"; }).join("");
    B.append(sub, pag, dock);

    var fondo = getComputedStyle(B).backgroundColor, tinta = getComputedStyle(B).color;
    if (/rgba\(0, 0, 0, 0\)|transparent/.test(fondo)) fondo = "#fff";
    var raiz = document.documentElement.style;
    raiz.setProperty("--mx-bg", fondo); raiz.setProperty("--mx-fg", tinta); raiz.setProperty("--mx-dock", "56px");

    function medirTop() {
      var h = document.querySelector("body > header") || document.querySelector("body > .notice"), t = 0;
      if (h) { var cs = getComputedStyle(h), r = h.getBoundingClientRect(); if (r.top < 80 && r.height < 130 && cs.display !== "none") t = Math.max(0, r.bottom); }
      raiz.setProperty("--mx-top", t + "px");
    }
    var portada = bloques[0], recorrido = null;
    bloques.slice(1).forEach(function (b) {
      b.classList.add("mx-b", "mx-oculto");
      if (/rgba\(0, 0, 0, 0\)|transparent/.test(getComputedStyle(b).backgroundColor)) b.style.backgroundColor = fondo;
    });

    /* páginas */
    var INDIVISIBLE = /^(ARTICLE|FIGURE|BUTTON|A|SVG|CANVAS|VIDEO|PICTURE|IMG|TABLE|LABEL|P|H1|H2|H3|H4|SELECT|SCRIPT|STYLE|DETAILS|DIALOG)$/i;
    var paginas = [], hojas = [], actual = 0, gi = 0, bi = 0;
    function partir(el, alto, salida, nivel) {
      [].forEach.call(el.children, function (c) {
        var cs = getComputedStyle(c);
        if (cs.display === "none" || cs.position === "absolute" || cs.position === "fixed") return;
        if (c.offsetHeight > alto * 0.3 && c.children.length && !INDIVISIBLE.test(c.tagName) && nivel < 6) partir(c, alto, salida, nivel + 1);
        else salida.push(c);
      });
    }
    /* cabe si ningún texto o control queda por debajo del borde (los adornos no cuentan) */
    function cabe(b) {
      if (b.scrollHeight <= b.clientHeight + 2) return true;
      var lim = b.getBoundingClientRect().bottom - 2;
      return [].every.call(b.querySelectorAll("h1,h2,h3,h4,p,a,button,input,select,textarea,li,label,td,dt,dd,figure,img"), function (e) {
        var r = e.getBoundingClientRect();
        return !r.height || r.bottom <= lim || /absolute|fixed/.test(getComputedStyle(e).position) || e.closest("[aria-hidden=true]");
      });
    }
    function limpiar(b) {
      [].forEach.call(b.querySelectorAll(".mx-off"), function (e) { e.classList.remove("mx-off"); });
      [].forEach.call(b.querySelectorAll("[data-mx-zoom]"), function (e) { e.style.zoom = ""; e.removeAttribute("data-mx-zoom"); });
    }
    function contenedoresVacios(b) {
      [].forEach.call(b.querySelectorAll("*"), function (e) {
        if (hojas.indexOf(e) >= 0) return;
        var dentro = hojas.filter(function (h) { return e.contains(h); });
        if (dentro.length) e.classList.toggle("mx-off", dentro.every(function (h) { return h.classList.contains("mx-off"); }));
      });
    }
    function repartir(b) {
      limpiar(b); paginas = []; hojas = []; actual = 0;
      if (b === portada || cabe(b)) { ver(b, 0); return; }
      partir(b, b.clientHeight - 60, hojas, 0);
      hojas.forEach(function (h) { h.classList.add("mx-off"); });
      var p = [];
      hojas.forEach(function (h) {
        h.classList.remove("mx-off"); p.push(h); contenedoresVacios(b);
        if (!cabe(b) && p.length > 1) { p.pop(); paginas.push(p); p.forEach(function (x) { x.classList.add("mx-off"); }); p = [h]; contenedoresVacios(b); }
      });
      if (p.length) paginas.push(p);
      ver(b, 0);
    }
    function ver(b, n) {
      var t = paginas.length || 1;
      actual = (n + t) % t;
      paginas.forEach(function (p, i) { p.forEach(function (x) { x.classList.toggle("mx-off", i !== actual); }); });
      if (paginas.length) contenedoresVacios(b);
      /* una pieza sola que no cabe se encoge */
      if (b !== portada && !cabe(b)) {
        var p = paginas.length ? paginas[actual] : [].slice.call(b.children);
        p.forEach(function (x) { x.style.zoom = ""; });
        var z = 1;
        for (var v = 0; v < 6 && !cabe(b); v++) {
          z = Math.max(0.45, z * Math.min(0.92, (b.clientHeight - 62) / Math.max(1, b.scrollHeight - 62)));
          p.forEach(function (x) { x.style.zoom = z; x.setAttribute("data-mx-zoom", ""); });
        }
      }
      var hayPaginas = actual < t - 1, despues = siguiente();
      pag.hidden = false;
      pag.querySelector('[data-d="-1"]').hidden = !gi && !bi && !actual;
      pag.querySelector("span").hidden = t < 2;
      pag.querySelector("span").textContent = (actual + 1) + " de " + t;
      pag.querySelector('[data-d="1"]').textContent = hayPaginas ? "Ver más ›" : despues ? "Seguir: " + despues.nombre + " ›" : "Volver al inicio ↺";
    }
    function siguiente() {
      if (bi + 1 < grupos[gi].length) return { g: gi, i: bi + 1, nombre: nombre(grupos[gi][bi + 1]) };
      if (gi + 1 < grupos.length) return { g: gi + 1, i: 0, nombre: (dock.children[gi + 1].textContent || "").trim() };
      return null;
    }
    function avanzar(d) {
      var t = paginas.length || 1;
      if (d > 0 && actual >= t - 1) { var x = siguiente(); mostrar(x ? x.g : 0, x ? x.i : 0); return; }
      if (d < 0 && !actual) { if (bi) mostrar(gi, bi - 1); else if (gi) mostrar(gi - 1, grupos[gi - 1].length - 1); return; }
      ver(activo(), actual + d);
    }
    function activo() { return grupos[gi][bi]; }
    function mostrar(g, i) {
      gi = g; bi = i || 0;
      bloques.slice(1).forEach(function (b) { b.classList.add("mx-oculto"); b.classList.remove("mx-activo", "mx-consub"); });
      var b = activo();
      if (b !== portada) { b.classList.remove("mx-oculto"); b.classList.add("mx-activo"); }
      sub.hidden = grupos[gi].length < 2;
      if (!sub.hidden) { b.classList.add("mx-consub"); sub.innerHTML = grupos[gi].map(function (x, k) { return '<button type="button" data-b="' + k + '" aria-selected="' + (k === bi) + '">' + nombre(x) + "</button>"; }).join(""); }
      [].forEach.call(dock.children, function (d, k) { d.setAttribute("aria-selected", k === gi); });
      window.scrollTo({ top: 0, behavior: "instant" });
      if (b !== portada) medirTop();
      if (recorrido) recorrido.ver(b === portada);
      requestAnimationFrame(function () { repartir(b); dispatchEvent(new Event("scroll")); });
      setTimeout(function () { if (activo() === b) repartir(b); }, 450); /* imágenes y contenido tardío */
    }
    function irA(el) {
      for (var g = 0; g < grupos.length; g++) for (var i = 0; i < grupos[g].length; i++) {
        var b = grupos[g][i];
        if (b === el || b.contains(el)) {
          mostrar(g, i);
          if (b !== el) setTimeout(function () { paginas.forEach(function (p, n) { if (p.some(function (h) { return h === el || h.contains(el) || el.contains(h); })) ver(b, n); }); }, 500);
          return true;
        }
      }
      return false;
    }
    dock.onclick = function (e) { var x = e.target.closest("[data-g]"); if (x) mostrar(+x.dataset.g, 0); };
    sub.onclick = function (e) { var x = e.target.closest("[data-b]"); if (x) mostrar(gi, +x.dataset.b); };
    pag.onclick = function (e) { var x = e.target.closest("[data-d]"); if (x) avanzar(+x.dataset.d); };
    var x0 = null, y0 = 0;
    addEventListener("touchstart", function (e) { x0 = e.target.closest(".mx-b") && !e.target.closest("input,select,textarea,canvas") ? e.touches[0].clientX : null; y0 = e.touches[0].clientY; }, { passive: true });
    addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y0)) ver(activo(), actual + (dx < 0 ? 1 : -1)); x0 = null; }, { passive: true });
    /* enlaces y botones de la demo que bajaban a una sección */
    document.addEventListener("click", function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a) return;
      var h = a.getAttribute("href"), t = h.length > 1 ? document.getElementById(h.slice(1)) : bloques[0];
      if (t && irA(t)) e.preventDefault();
    }, true);
    var nativo = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = function (o) { if (!irA(this)) nativo.call(this, o); };
    document.addEventListener("invalid", function (e) { irA(e.target); }, true);
    var tm;
    addEventListener("resize", function () { clearTimeout(tm); tm = setTimeout(function () { medirTop(); repartir(activo()); }, 150); });
    if (/[?&]preview/.test(location.search)) document.documentElement.classList.add("mx-foto");
    medirTop();
    mostrar(0, 0);
    recorrido = escenas(function () { return activo() === portada; });
    window.PairxModulos = { mostrar: mostrar, grupos: grupos };
  }
  if (document.readyState === "complete") arrancar(); else addEventListener("load", arrancar);
})();
