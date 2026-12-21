/* ==========================================================================
   Ferretería La Tuerca · lógica de la demo PairX
   Datos de ejemplo (negocio ficticio). Lista de materiales + asesor +
   catálogo + préstamo + horario en vivo. Sin dependencias.
   ========================================================================== */
(function () {
  "use strict";

  var WA = "573106995632";
  var root = document.documentElement;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function money(n) {
    return "$" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function wa(text) {
    return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
  }
  var reduceMotion = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  /* ---------------- Datos ---------------- */
  var CATS = [
    { id: "herramienta", name: "Herramienta" },
    { id: "tornilleria", name: "Tornillería" },
    { id: "pintura", name: "Pintura" },
    { id: "electricos", name: "Eléctricos" },
    { id: "plomeria", name: "Plomería" }
  ];
  var PRODUCTS = [
    { id: "h1", cat: "herramienta", name: "Martillo de uña 16 oz", spec: "Mango de fibra · uña curva", price: 32000 },
    { id: "h2", cat: "herramienta", name: "Juego de destornilladores", spec: "6 piezas · punta imantada", price: 28000 },
    { id: "h3", cat: "herramienta", name: "Taladro percutor 650 W", spec: "Con maletín · velocidad variable", price: 189000 },
    { id: "h4", cat: "herramienta", name: "Llave española 10″", spec: "Boca y corona · cromo vanadio", price: 26000 },
    { id: "h5", cat: "herramienta", name: "Cinta métrica 5 m", spec: "Freno y gancho metálico", price: 12000 },
    { id: "t1", cat: "tornilleria", name: "Tornillo drywall 1″", spec: "Caja x 100 · punta broca", price: 9500 },
    { id: "t2", cat: "tornilleria", name: "Chazos 8 mm", spec: "Bolsa x 50 · plástico reforzado", price: 4000 },
    { id: "t3", cat: "tornilleria", name: "Tuercas y arandelas", spec: "Libra surtida · 1/4 a 3/8″", price: 12000 },
    { id: "t4", cat: "tornilleria", name: "Tornillo 5 mm × 2″", spec: "Caja x 10 · cabeza hexagonal", price: 7500 },
    { id: "p1", cat: "pintura", name: "Vinilo tipo 1", spec: "Galón · más de 40 colores", price: 68000 },
    { id: "p2", cat: "pintura", name: "Rodillo + bandeja 9″", spec: "Antigoteo · felpa 3/8″", price: 22000 },
    { id: "p3", cat: "pintura", name: "Esmalte anticorrosivo", spec: "Cuarto de galón · secado rápido", price: 31000 },
    { id: "p4", cat: "pintura", name: "Lija de agua x 3", spec: "Grano 150 · para pared", price: 5500 },
    { id: "p5", cat: "pintura", name: "Cinta de enmascarar 24 mm", spec: "Rollo x 25 m", price: 6000 },
    { id: "e1", cat: "electricos", name: "Tomacorriente doble", spec: "Con polo a tierra · 110 V", price: 14500 },
    { id: "e2", cat: "electricos", name: "Cable encauchetado 12 AWG", spec: "Por metro · tres hilos", price: 4200 },
    { id: "e3", cat: "electricos", name: "Cinta aislante", spec: "Rollo 19 mm × 20 m", price: 4500 },
    { id: "e4", cat: "electricos", name: "Bombillo LED 9 W", spec: "Luz blanca · rosca E27", price: 8500 },
    { id: "pl1", cat: "plomeria", name: "Cinta de teflón", spec: "Rollo 1/2″ × 10 m", price: 3000 },
    { id: "pl2", cat: "plomeria", name: "Empaque para llave de volante", spec: "Universal 1/2″ · con tornillo", price: 4500 },
    { id: "pl3", cat: "plomeria", name: "Sifón de botella doble", spec: "PVC 1 1/2″ · con adaptadores", price: 22000 }
  ];
  var BY_ID = {};
  PRODUCTS.forEach(function (p) { BY_ID[p.id] = p; });

  var PROJECTS = [
    {
      no: "0042", title: "Colgar un mueble o repisa",
      desc: "Para colgar un mueble liviano o una repisa en pared.",
      tip: "Si el muro es concreto o ladrillo, usa chazo del 8 y tornillo de 2″. Si es drywall, tornillo de drywall y busca la viga. El taladro se puede pedir prestado desde $150.000.",
      items: [{ id: "t2", q: 1 }, { id: "t4", q: 1 }]
    },
    {
      no: "0047", title: "Arreglar la llave del lavamanos",
      desc: "Para una llave de lavamanos que gotea o no cierra bien.",
      tip: "Cierra la llave de paso antes de empezar. Si tu llave es de palanca o monomando, lleva cartucho; mándanos una foto y te decimos cuál es.",
      items: [{ id: "pl2", q: 1 }, { id: "pl1", q: 1 }, { id: "h4", q: 1 }]
    },
    {
      no: "0051", title: "Pintar una habitación",
      desc: "Material base para una habitación de tamaño medio, dos manos.",
      tip: "Un galón rinde unos 35 m² por mano. Lija, limpia y deja secar entre manos. El color lo mezclamos en mostrador; trae una muestra o el código.",
      items: [{ id: "p1", q: 2 }, { id: "p2", q: 1 }, { id: "p4", q: 1 }, { id: "p5", q: 1 }]
    },
    {
      no: "0056", title: "Cambiar un tomacorriente",
      desc: "Para reemplazar un tomacorriente doble por uno nuevo con polo a tierra.",
      tip: "Baja el breaker y confirma que no hay corriente antes de tocar. Si el cable está quemado o derretido, no lo uses: mándanos una foto y te decimos cómo seguir.",
      items: [{ id: "e1", q: 1 }, { id: "e2", q: 3 }, { id: "e3", q: 1 }, { id: "h2", q: 1 }]
    }
  ];

  /* ---------------- Estado ---------------- */
  var cart = {};      // id -> cantidad
  var order = [];     // ids en orden de entrada
  var activeCat = CATS[0].id;
  var activeProj = 0;
  var tkQty = PROJECTS.map(function (p) { return p.items.map(function (it) { return it.q; }); });
  var tkOn = PROJECTS.map(function (p) { return p.items.map(function () { return true; }); });

  function setQty(id, qty) {
    if (!BY_ID[id]) return;
    qty = Math.max(0, Math.min(99, Math.floor(qty || 0)));
    if (qty > 0) {
      if (!cart[id]) order.push(id);
      cart[id] = qty;
    } else if (cart[id]) {
      delete cart[id];
      var i = order.indexOf(id);
      if (i > -1) order.splice(i, 1);
    }
  }
  function addQty(id, delta) { setQty(id, (cart[id] || 0) + delta); }
  function cartCount() { return order.reduce(function (n, id) { return n + cart[id]; }, 0); }
  function cartTotal() { return order.reduce(function (n, id) { return n + cart[id] * BY_ID[id].price; }, 0); }

  /* ---------------- Mensajes de WhatsApp ---------------- */
  function listMessage(intro, rows) {
    if (!rows.length) return intro + " ¿Me ayudan a armar la lista?";
    var out = [intro, ""];
    rows.forEach(function (r) {
      out.push("• " + r.qty + " × " + r.name + " — " + money(r.price * r.qty));
    });
    var total = rows.reduce(function (n, r) { return n + r.price * r.qty; }, 0);
    out.push("", "Total de referencia: " + money(total) + " COP.", "(Precios de la página; confírmenme existencia y domicilio, por favor.)");
    return out.join("\n");
  }
  function cartRows() {
    return order.map(function (id) {
      return { name: BY_ID[id].name, qty: cart[id], price: BY_ID[id].price };
    });
  }
  function cartMessage() {
    return listMessage("Hola Ferretería La Tuerca, esta es mi lista de materiales:", cartRows());
  }
  function ticketRows(pi) {
    return PROJECTS[pi].items.map(function (it, k) {
      return { p: BY_ID[it.id], qty: tkQty[pi][k], on: tkOn[pi][k] };
    });
  }
  function effectiveRows(pi) {
    var map = {}, seq = [];
    PROJECTS[pi].items.forEach(function (it, k) {
      if (!tkOn[pi][k]) return;
      var p = BY_ID[it.id], q = Math.max(cart[it.id] || 0, tkQty[pi][k]);
      map[it.id] = { name: p.name, qty: q, price: p.price };
      seq.push(it.id);
    });
    order.forEach(function (id) {
      if (map[id]) return;
      map[id] = { name: BY_ID[id].name, qty: cart[id], price: BY_ID[id].price };
      seq.push(id);
    });
    return seq.map(function (id) { return map[id]; });
  }
  function ticketMessage(pi) {
    return listMessage("Hola Ferretería La Tuerca, quiero cotizar este proyecto: " + PROJECTS[pi].title + ".", effectiveRows(pi));
  }

  /* ---------------- Horario en vivo (America/Bogota) ---------------- */
  /* [domingo, lunes, martes, miércoles, jueves, viernes, sábado] en minutos desde medianoche */
  var SCHED = [
    { o: 480, c: 720 },
    { o: 420, c: 1110 },
    { o: 420, c: 1110 },
    { o: 420, c: 1110 },
    { o: 420, c: 1110 },
    { o: 420, c: 1110 },
    { o: 420, c: 960 }
  ];
  var DAY_NAMES = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  var WD = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  var bogotaFmt = null;
  try {
    bogotaFmt = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Bogota", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23"
    });
  } catch (e) { bogotaFmt = null; }

  function bogotaNow() {
    if (bogotaFmt && bogotaFmt.formatToParts) {
      var o = {};
      bogotaFmt.formatToParts(new Date()).forEach(function (p) { o[p.type] = p.value; });
      var wd = WD[o.weekday], hh = parseInt(o.hour, 10), mm = parseInt(o.minute, 10);
      if (typeof wd === "number" && !isNaN(hh) && !isNaN(mm)) {
        if (hh === 24) hh = 0;
        return { day: wd, min: hh * 60 + mm };
      }
    }
    var d = new Date();
    return { day: d.getDay(), min: d.getHours() * 60 + d.getMinutes() };
  }
  function hm(min) {
    var h = Math.floor(min / 60), m = min % 60;
    var ap = h >= 12 ? "p. m." : "a. m.";
    h = h % 12; if (h === 0) h = 12;
    return h + ":" + (m < 10 ? "0" + m : m) + " " + ap;
  }
  function liveState(info) {
    var s = SCHED[info.day], k, d, next = null;
    if (s && info.min >= s.o && info.min < s.c) {
      return { open: true, text: "Abierto ahora · hasta las " + hm(s.c) };
    }
    if (s && info.min < s.o) {
      return { open: false, text: "Cerrado · abre hoy a las " + hm(s.o) };
    }
    for (k = 1; k <= 7; k++) {
      d = (info.day + k) % 7;
      if (SCHED[d]) { next = { off: k, d: d, s: SCHED[d] }; break; }
    }
    if (!next) return { open: false, text: "Cerrado" };
    var when = next.off === 1 ? "mañana" : "el " + DAY_NAMES[next.d].toLowerCase();
    return { open: false, text: "Cerrado · abre " + when + " a las " + hm(next.s.o) };
  }
  function updateLive() {
    var live = $("#live"), txt = $("#liveText");
    if (!live || !txt) return;
    var info = bogotaNow();
    var st = liveState(info);
    if (txt.textContent !== st.text) txt.textContent = st.text;
    live.classList.toggle("is-closed", !st.open);
    $$(".hrow").forEach(function (row) {
      var days = (row.getAttribute("data-days") || "").split(/-/).map(Number);
      var isToday = days.indexOf(info.day) > -1;
      row.classList.toggle("is-today", isToday);
      var lab = row.querySelector("span");
      if (!lab) return;
      var chip = lab.querySelector(".today-chip");
      if (isToday && !chip) {
        chip = document.createElement("span");
        chip.className = "today-chip";
        chip.textContent = "Hoy";
        lab.appendChild(chip);
      } else if (!isToday && chip && chip.parentNode) {
        chip.parentNode.removeChild(chip);
      }
    });
  }

  /* ---------------- Números animados ---------------- */
  function countTo(el, to) {
    if (!el) return;
    var from = typeof el._val === "number" ? el._val : to;
    el._val = to;
    if (reduceMotion || from === to || !window.requestAnimationFrame) {
      el.textContent = money(to);
      return;
    }
    if (el._raf) cancelAnimationFrame(el._raf);
    var t0 = null, dur = 420;
    function step(ts) {
      if (t0 === null) t0 = ts;
      var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = money(from + (to - from) * e);
      if (k < 1) el._raf = requestAnimationFrame(step);
      else { el._raf = 0; el.textContent = money(to); }
    }
    el._raf = requestAnimationFrame(step);
  }

  /* ---------------- Aviso flotante (toast) ---------------- */
  var toastEl = $("#toast"), toastTimer = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  /* ---------------- Referencias UI ---------------- */
  var catTabs = $("#catTabs"), catPanels = $("#catPanels");
  var tkLines = $("#tkLines");
  var fab = $("#fab"), cartEl = $("#cart"), backdrop = $("#cartBackdrop"), cartClose = $("#cartClose");
  var cartBody = $("#cartLines");
  var boardHint = $("#boardHint");
  var HINT_DEFAULT = "Toca una herramienta para agregarla a tu lista.";
  var cartOpen = false, lastFocus = null;
  var ICON_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';

  function hintFor(id) {
    var p = BY_ID[id];
    if (!p) return HINT_DEFAULT;
    return cart[id]
      ? p.name + " · " + money(p.price) + " — en tu lista (" + cart[id] + ")"
      : p.name + " · " + money(p.price) + " — toca para agregar";
  }

  /* ---------------- Catálogo ---------------- */
  function buildCatalog() {
    if (!catTabs || !catPanels) return;
    catTabs.innerHTML = CATS.map(function (c, i) {
      var count = PRODUCTS.filter(function (p) { return p.cat === c.id; }).length;
      return '<button class="cat-tab" type="button" role="tab" id="ctab-' + c.id + '" aria-controls="cpanel-' + c.id +
        '" aria-selected="' + (i === 0 ? "true" : "false") + '" tabindex="' + (i === 0 ? "0" : "-1") +
        '" data-cat="' + c.id + '">' + esc(c.name) + '<b>' + count + "</b></button>";
    }).join("");

    catPanels.innerHTML = CATS.map(function (c, i) {
      var items = PRODUCTS.filter(function (p) { return p.cat === c.id; });
      return '<div class="cat-panel" role="tabpanel" id="cpanel-' + c.id + '" aria-labelledby="ctab-' + c.id + '" tabindex="0"' +
        (i === 0 ? "" : " hidden") + '><div class="prod-grid">' +
        items.map(function (p) {
          return '<div class="prod" data-id="' + p.id + '">' +
            '<div class="prod-info"><b>' + esc(p.name) + "</b><small>" + esc(p.spec) + "</small></div>" +
            '<div class="prod-side">' +
              '<span class="prod-price">' + money(p.price) + "</span>" +
              '<button class="add-btn" type="button" data-act="add" aria-label="Agregar ' + esc(p.name) + ' a mi lista">+ Agregar</button>' +
              '<div class="qty-ctl" hidden>' +
                '<button type="button" data-act="dec" aria-label="Quitar uno de ' + esc(p.name) + '">−</button>' +
                '<output aria-label="Cantidad de ' + esc(p.name) + '">0</output>' +
                '<button type="button" data-act="inc" aria-label="Agregar uno de ' + esc(p.name) + '">+</button>' +
              "</div>" +
            "</div>" +
          "</div>";
        }).join("") +
        "</div></div>";
    }).join("");

    catTabs.addEventListener("click", function (e) {
      var tab = e.target.closest ? e.target.closest(".cat-tab") : null;
      if (tab) selectCat(tab.getAttribute("data-cat"), false);
    });
    catTabs.addEventListener("keydown", function (e) {
      onTabKey(e, catTabs, ".cat-tab", "data-cat", false, function (id) { selectCat(id, true); });
    });
    catPanels.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("button[data-act]") : null;
      if (!btn) return;
      var row = btn.closest(".prod");
      if (!row) return;
      handleProductAction(row.getAttribute("data-id"), btn.getAttribute("data-act"));
    });
  }

  function selectCat(id, focus) {
    if (!CATS.some(function (c) { return c.id === id; })) return;
    activeCat = id;
    $$(".cat-tab", catTabs).forEach(function (t) {
      var on = t.getAttribute("data-cat") === id;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    $$(".cat-panel", catPanels).forEach(function (p) { p.hidden = p.id !== "cpanel-" + id; });
  }

  function focusProd(id, act) {
    var row = $('.prod[data-id="' + id + '"]', catPanels);
    if (!row) return;
    var el = $('.prod-side [data-act="' + act + '"]', row);
    if (el && !el.hidden) el.focus({ preventScroll: true });
  }

  function handleProductAction(id, act) {
    var p = BY_ID[id];
    if (!p) return;
    if (act === "add") {
      setQty(id, (cart[id] || 0) + 1);
      sync();
      toast("«" + p.name + "» agregado a tu lista");
      bumpFab();
      focusProd(id, "inc");
    } else if (act === "inc") {
      addQty(id, 1);
      sync();
      focusProd(id, "inc");
    } else if (act === "dec") {
      if ((cart[id] || 0) <= 1) {
        setQty(id, 0);
        sync();
        toast("«" + p.name + "» quitado de tu lista");
        focusProd(id, "add");
      } else {
        addQty(id, -1);
        sync();
        focusProd(id, "dec");
      }
    }
  }

  /* ---------------- Teclado de pestañas (roving tabindex) ---------------- */
  function onTabKey(e, list, sel, attr, vertical, cb) {
    var key = e.key, tabs = $$(sel, list), idx = tabs.indexOf(document.activeElement);
    if (idx < 0) return;
    var next = -1, prevKey = vertical ? "ArrowUp" : "ArrowLeft", nextKey = vertical ? "ArrowDown" : "ArrowRight";
    if (key === nextKey) next = (idx + 1) % tabs.length;
    else if (key === prevKey) next = (idx - 1 + tabs.length) % tabs.length;
    else if (key === "Home") next = 0;
    else if (key === "End") next = tabs.length - 1;
    if (next < 0) return;
    e.preventDefault();
    cb(tabs[next].getAttribute(attr));
  }

  /* ---------------- Asesor (pestañas verticales + ficha) ---------------- */
  function selectProject(pi, focus) {
    if (!PROJECTS[pi]) return;
    activeProj = pi;
    var proj = PROJECTS[pi];
    $$(".ptab").forEach(function (t, k) {
      var on = k === pi;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    var ticket = $("#ticket");
    if (ticket) ticket.setAttribute("aria-labelledby", "ptab-" + pi);
    var setTxt = function (sel, txt) { var el = $(sel); if (el) el.textContent = txt; };
    setTxt("#tkNo", "N.º " + proj.no);
    setTxt("#tkTitle", proj.title);
    setTxt("#tkDesc", proj.desc);
    setTxt("#tkTip", proj.tip);
    renderTicketLines();
    syncTicket();
  }

  function renderTicketLines() {
    if (!tkLines) return;
    var proj = PROJECTS[activeProj];
    tkLines.innerHTML = proj.items.map(function (it, k) {
      var p = BY_ID[it.id];
      return '<div class="tk-line" data-id="' + p.id + '">' +
        '<label class="tk-check"><input type="checkbox" aria-label="Incluir ' + esc(p.name) + ' en el cálculo"><span class="box" aria-hidden="true"></span></label>' +
        '<div class="tk-info"><b>' + esc(p.name) + "</b><small>" + esc(p.spec) + " · " + money(p.price) + " c/u</small></div>" +
        '<div class="tk-qty">' +
          '<button type="button" data-act="dec" aria-label="Quitar uno de ' + esc(p.name) + '">−</button>' +
          '<output aria-label="Cantidad de ' + esc(p.name) + '">' + tkQty[activeProj][k] + "</output>" +
          '<button type="button" data-act="inc" aria-label="Agregar uno de ' + esc(p.name) + '">+</button>' +
        "</div>" +
        '<strong class="tk-price">' + money(p.price * tkQty[activeProj][k]) + "</strong>" +
      "</div>";
    }).join("");
  }

  function ticketState() {
    var rows = ticketRows(activeProj);
    var on = rows.filter(function (r) { return r.on; });
    var total = on.reduce(function (n, r) { return n + r.p.price * r.qty; }, 0);
    var units = on.reduce(function (n, r) { return n + r.qty; }, 0);
    return { rows: rows, on: on, total: total, units: units };
  }

  function renderTicketDerived(snap) {
    var st = ticketState();
    var totEl = $("#tkTotal");
    if (totEl && snap) totEl._val = st.total;
    countTo(totEl, st.total);

    var c = $("#tkCount");
    if (c) c.textContent = st.units === 1 ? "1 material" : st.units + " materiales";

    var addBtn = $("#tkAdd");
    if (addBtn) {
      var allIn = st.on.length > 0 && st.on.every(function (r) { return (cart[r.p.id] || 0) >= r.qty; });
      addBtn.disabled = st.on.length === 0;
      addBtn.dataset.mode = st.on.length === 0 ? "empty" : (allIn ? "in" : "add");
      addBtn.textContent = st.on.length === 0 ? "Elige al menos un material" : (allIn ? "En tu lista ✓ · Verla" : "Agregar a mi lista");
    }
    var waEl = $("#tkWa");
    if (waEl) waEl.href = wa(ticketMessage(activeProj));
  }

  function syncTicket() {
    if (!tkLines) return;
    $$(".tk-line", tkLines).forEach(function (row, k) {
      var id = row.getAttribute("data-id");
      if (!BY_ID[id] || !PROJECTS[activeProj].items[k]) return;
      var on = tkOn[activeProj][k], q = tkQty[activeProj][k];
      row.classList.toggle("off", !on);
      var cb = $(".tk-check input", row);
      if (cb) cb.checked = on;
      $$(".tk-qty button", row).forEach(function (b) { b.disabled = !on; });
      var out = $(".tk-qty output", row);
      if (out) out.textContent = String(q);
      var pr = $(".tk-price", row);
      if (pr) pr.textContent = money(BY_ID[id].price * q);
      var info = $(".tk-info b", row);
      if (info) info.textContent = BY_ID[id].name;
    });
    renderTicketDerived(false);
  }

  function attachTicket() {
    $$(".ptab").forEach(function (tab, k) {
      tab.addEventListener("click", function () { selectProject(k, false); });
      tab.addEventListener("keydown", function (e) {
        onTabKey(e, tab.parentNode, ".ptab", "data-proj", true, function (v) { selectProject(parseInt(v, 10), true); });
      });
    });
    if (!tkLines) return;
    tkLines.addEventListener("change", function (e) {
      var cb = e.target;
      if (!cb || cb.type !== "checkbox") return;
      var row = cb.closest(".tk-line");
      var rows = $$(".tk-line", tkLines);
      var k = rows.indexOf(row);
      if (k < 0) return;
      tkOn[activeProj][k] = cb.checked;
      sync();
    });
    tkLines.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("button[data-act]") : null;
      if (!btn) return;
      var row = btn.closest(".tk-line");
      var rows = $$(".tk-line", tkLines);
      var k = rows.indexOf(row);
      if (k < 0) return;
      if (!tkOn[activeProj][k]) return;
      if (btn.getAttribute("data-act") === "inc") tkQty[activeProj][k] = Math.min(99, tkQty[activeProj][k] + 1);
      else tkQty[activeProj][k] = Math.max(1, tkQty[activeProj][k] - 1);
      sync();
    });
    var tkAdd = $("#tkAdd");
    if (tkAdd) tkAdd.addEventListener("click", function () {
      if (tkAdd.dataset.mode === "in") { openCart(); return; }
      var on = ticketState().on;
      if (!on.length) return;
      var changed = 0;
      on.forEach(function (r) {
        var before = cart[r.p.id] || 0;
        if (r.qty > before) { setQty(r.p.id, r.qty); changed++; }
      });
      sync();
      if (changed > 0) {
        toast(changed === 1 ? "1 material agregado a tu lista" : changed + " materiales agregados a tu lista");
        bumpFab();
      } else {
        toast("Esos materiales ya están en tu lista");
      }
    });
  }

  /* ---------------- Lista (panel lateral) ---------------- */
  function focusables() {
    if (!cartEl) return [];
    return $$('a[href],button:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])', cartEl).filter(function (el) {
      return !el.hidden && el.offsetParent !== null;
    });
  }
  function openCart() {
    if (cartOpen || !cartEl || !order.length) return;
    cartOpen = true;
    lastFocus = document.activeElement;
    cartEl.classList.add("open");
    if (backdrop) backdrop.classList.add("show");
    root.classList.add("cart-open");
    if (fab) fab.setAttribute("aria-expanded", "true");
    if (cartClose) cartClose.focus();
  }
  function restoreFocus() {
    var t = lastFocus;
    if (t && document.contains(t) && typeof t.focus === "function" && t.offsetWidth > 0 && t.offsetHeight > 0 && window.getComputedStyle(t).visibility !== "hidden") {
      t.focus();
      return;
    }
    if (fab && fab.classList.contains("has")) { fab.focus(); return; }
    var fb = $(".brand");
    if (fb) fb.focus();
  }
  function closeCart() {
    if (!cartOpen) return;
    cartOpen = false;
    cartEl.classList.remove("open");
    if (backdrop) backdrop.classList.remove("show");
    root.classList.remove("cart-open");
    if (fab) fab.setAttribute("aria-expanded", "false");
    restoreFocus();
  }
  function bumpFab() {
    if (!fab || reduceMotion) return;
    fab.classList.remove("bump");
    void fab.offsetWidth;
    fab.classList.add("bump");
    setTimeout(function () { fab.classList.remove("bump"); }, 380);
  }
  function focusInCart(id, act) {
    var el = id ? $('.cart-row[data-id="' + id + '"] [data-act="' + act + '"]', cartBody) : null;
    if (!el) el = $('.cart-row [data-act="dec"]', cartBody);
    if (!el) el = $("#cartEmptyGo");
    if (!el) el = cartClose;
    if (el) el.focus();
  }
  function renderCart() {
    if (!cartBody) return;
    cartBody.innerHTML = order.map(function (id) {
      var p = BY_ID[id], q = cart[id];
      return '<div class="cart-row" data-id="' + id + '">' +
        '<div class="cart-row-info"><b>' + esc(p.name) + "</b><small>" + esc(p.spec) + " · " + money(p.price) + " c/u</small></div>" +
        '<div class="cart-row-side">' +
          '<span class="cart-row-total">' + money(p.price * q) + "</span>" +
          '<div class="cart-row-ctl">' +
            '<div class="qty-ctl">' +
              '<button type="button" data-act="dec" aria-label="Quitar uno de ' + esc(p.name) + '">−</button>' +
              '<output aria-label="Cantidad de ' + esc(p.name) + '">' + q + "</output>" +
              '<button type="button" data-act="inc" aria-label="Agregar uno de ' + esc(p.name) + '">+</button>' +
            "</div>" +
            '<button class="rm" type="button" data-act="rm" aria-label="Quitar ' + esc(p.name) + ' de mi lista">' + ICON_X + "</button>" +
          "</div>" +
        "</div>" +
      "</div>";
    }).join("");
    var empty = $("#cartEmpty"), foot = $("#cartFoot");
    if (empty) empty.hidden = order.length > 0;
    if (foot) foot.hidden = order.length === 0;
  }
  function attachCart() {
    if (fab) fab.addEventListener("click", function () { if (order.length) openCart(); });
    if (cartClose) cartClose.addEventListener("click", closeCart);
    if (backdrop) backdrop.addEventListener("click", closeCart);
    var emptyGo = $("#cartEmptyGo");
    if (emptyGo) emptyGo.addEventListener("click", function () {
      closeCart();
      var tab = $(".ptab[aria-selected='true']") || $(".ptab");
      var target = $("#asesor");
      if (target && target.scrollIntoView) target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      if (tab) tab.focus({ preventScroll: true });
    });
    var cartClear = $("#cartClear");
    if (cartClear) cartClear.addEventListener("click", function () {
      order.slice().forEach(function (id) { setQty(id, 0); });
      sync();
      toast("Lista vaciada");
      if (cartClose) cartClose.focus();
    });
    if (cartBody) cartBody.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("button[data-act]") : null;
      if (!btn || !cartBody.contains(btn)) return;
      var row = btn.closest(".cart-row");
      var id = row && row.getAttribute("data-id");
      if (!id || !BY_ID[id]) return;
      var act = btn.getAttribute("data-act");
      if (act === "inc") {
        addQty(id, 1);
        sync();
        focusInCart(id, "inc");
      } else if (act === "dec") {
        if ((cart[id] || 0) <= 1) {
          setQty(id, 0);
          sync();
          toast("«" + BY_ID[id].name + "» quitado de tu lista");
          focusInCart(null, "dec");
        } else {
          addQty(id, -1);
          sync();
          focusInCart(id, "dec");
        }
      } else if (act === "rm") {
        setQty(id, 0);
        sync();
        toast("«" + BY_ID[id].name + "» quitado de tu lista");
        focusInCart(null, "dec");
      }
    });
    document.addEventListener("keydown", function (e) {
      if (!cartOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeCart();
        return;
      }
      if (e.key !== "Tab" || !cartEl) return;
      var f = focusables();
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !cartEl.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !cartEl.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  /* ---------------- Sincronización total ---------------- */
  function sync() {
    var n = cartCount(), total = cartTotal(), has = n > 0;

    // tablero
    $$(".tool").forEach(function (btn) {
      var id = btn.getAttribute("data-id"), p = BY_ID[id], q = cart[id] || 0;
      if (!p) return;
      btn.classList.toggle("in", q > 0);
      btn.setAttribute("aria-label", p.name + ": " + (q ? "agregar otro a mi lista (" + q + " en tu lista)" : "agregar a mi lista"));
    });
    if (boardHint && document.activeElement && document.activeElement.classList && document.activeElement.classList.contains("tool")) {
      boardHint.textContent = hintFor(document.activeElement.getAttribute("data-id"));
    }

    // catálogo
    if (catPanels) $$(".prod", catPanels).forEach(function (row) {
      var id = row.getAttribute("data-id"), q = cart[id] || 0;
      var add = $(".add-btn", row), ctl = $(".qty-ctl", row), out = $(".qty-ctl output", row);
      if (add) add.hidden = q > 0;
      if (ctl) ctl.hidden = q === 0;
      if (out) out.textContent = String(q);
    });

    // asesor
    syncTicket();

    // lista
    renderCart();
    if (cartBody) {
      var ct = $("#cartTotal");
      if (ct) countTo(ct, total);
      var cw = $("#cartWa");
      if (cw) cw.href = wa(cartMessage());
    }

    // botón flotante
    if (fab) {
      fab.classList.toggle("has", has);
      var fc = $("#fabCount"), ft = $("#fabTotal");
      if (fc) fc.textContent = String(n);
      if (ft) countTo(ft, total);
      fab.setAttribute("aria-label", has
        ? "Abrir mi lista: " + n + (n === 1 ? " material" : " materiales") + ", total " + money(total)
        : "Mi lista está vacía");
    }
  }

  /* ---------------- Tablero de herramientas ---------------- */
  function attachBoard() {
    $$(".tool").forEach(function (btn) {
      var id = btn.getAttribute("data-id");
      if (!BY_ID[id]) return;
      btn.addEventListener("click", function () {
        addQty(id, 1);
        sync();
        toast("«" + BY_ID[id].name + "» agregado a tu lista");
        bumpFab();
        if (boardHint) boardHint.textContent = hintFor(id);
      });
      btn.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "touch") return;
        if (boardHint) boardHint.textContent = hintFor(id);
      });
      btn.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "touch" && document.activeElement === btn) return;
        if (boardHint) boardHint.textContent = document.activeElement === btn ? hintFor(id) : HINT_DEFAULT;
      });
      btn.addEventListener("focus", function () { if (boardHint) boardHint.textContent = hintFor(id); });
      btn.addEventListener("blur", function () {
        if (boardHint && !(btn.matches && btn.matches(":hover"))) boardHint.textContent = HINT_DEFAULT;
      });
    });
  }

  /* ---------------- Aparición al hacer scroll ---------------- */
  function attachReveal() {
    var els = $$(".rv");
    if (!els.length) return;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- Inicio ---------------- */
  buildCatalog();
  attachTicket();
  attachCart();
  attachBoard();
  selectProject(0, false);
  sync();
  updateLive();
  setInterval(updateLive, 60000);
  attachReveal();
})();
