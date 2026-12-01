/* Pedido compartido de los borradores de Absurda (mismo flujo que Holy Water):
   hoja de producto (tamaño + cantidad) → carrito → 1 Pedido · 2 Tus datos · 3 Ticket → WhatsApp.
   Uso:  Pedido.init({ imgBase: "../comun/img/" });  Pedido.abrir("la-absurda");  Pedido.carrito();
         Pedido.alCambiar((n, total) => ...)   — para pintar el contador del botón propio de cada borrador. */
(() => {
  "use strict";
  const D = window.ABSURDA;
  const $ = (s, r = document) => r.querySelector(s);
  const cop = n => "$" + n.toLocaleString("es-CO");
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const ALL = new Map();
  D.carta.forEach(c => c.items.forEach(i => { i.cat = c.id; i.catNombre = c.nombre; ALL.set(i.id, i); }));
  let IMG = "img/", listeners = [], lastFocus = null;

  /* ---------- DOM ---------- */
  function montar() {
    document.body.insertAdjacentHTML("beforeend", `
      <div class="p-ov" id="pOv"></div>
      <div class="p-sheet" id="pSheet" role="dialog" aria-modal="true" aria-labelledby="pName"></div>
      <aside class="p-drawer" id="pDrawer" role="dialog" aria-modal="true" aria-labelledby="pDT">
        <div class="p-dh"><h3 id="pDT">Tu pedido</h3><button class="p-x" id="pClose" aria-label="Cerrar pedido">×</button></div>
        <div class="p-db" id="pBody"></div><div class="p-df" id="pFoot"></div>
      </aside>
      <div class="p-toast" id="pToast" role="status"></div>`);
  }
  const imgSrc = i => i.img ? IMG + i.img + ".jpg" : i.ref ? IMG + i.ref + ".webp" : i.ilus ? IMG + i.ilus + ".webp" : null;
  const thumb = (i, cls = "") => imgSrc(i) ? `<img class="${cls}" src="${imgSrc(i)}" alt="">` : `<div class="p-noimg ${cls}" aria-hidden="true"><img src="${IMG}logo.png" alt="" style="width:70%;height:70%;object-fit:contain;opacity:.85"></div>`;

  /* ---------- bloqueo de scroll del fondo ---------- */
  let lockY = 0, locked = false;
  function lock(on) {
    if (on === locked) return; locked = on; const b = document.body, h = document.documentElement;
    if (on) { lockY = scrollY; h.style.scrollBehavior = "auto"; b.style.position = "fixed"; b.style.top = -lockY + "px"; b.style.left = b.style.right = "0"; }
    else { b.style.position = b.style.top = b.style.left = b.style.right = ""; scrollTo(0, lockY); h.style.scrollBehavior = ""; }
  }

  /* ---------- hoja de producto ---------- */
  let cur = null, curSize = 0, curQty = 1;
  function abrir(id) {
    cur = ALL.get(id); if (!cur) return; curSize = cur.precios.length > 1 ? -1 : 0; curQty = 1; lastFocus = document.activeElement;
    const i = cur, sh = $("#pSheet");
    sh.innerHTML = `<button class="p-x" data-x aria-label="Cerrar">×</button><div class="p-pd">
      <div class="p-ph">${imgSrc(i) ? `<img src="${imgSrc(i)}" alt="${esc(i.nombre)}"><small>${i.img ? "Foto de Absurda" : i.ref ? "Foto de referencia · falta la foto real" : "Ilustración 3D · falta la foto real"}</small>` : `<div style="width:100%;height:100%;display:grid;place-items:center;font-size:7rem"><img src="${IMG}logo.png" alt="" style="width:45%;opacity:.9"></div><small>Aquí va la foto de este plato</small>`}</div>
      <div class="p-tx"><span class="p-kick">${esc(i.catNombre)}${i.tag ? " · " + esc(i.tag) : ""}</span><h3 id="pName">${esc(i.nombre)}</h3><p>${esc(i.desc)}</p>
        ${i.precios.length > 1 ? `<p class="p-pick" id="pPick">¿Con o sin papas?</p>` : ""}<div class="p-sizes" role="radiogroup" aria-label="¿Con o sin papas?">${i.precios.map((p, k) => `<button class="p-size" role="radio" aria-checked="${k === curSize}" data-k="${k}"><span>${p[0]}</span><b>${cop(p[1])}</b></button>`).join("")}</div>
        <div class="p-foot"><div class="p-qty"><button data-q="-1" aria-label="Quitar uno">−</button><output id="pQ">1</output><button data-q="1" aria-label="Sumar uno">+</button></div><button class="p-btn p-btn-a" id="pAdd"></button></div>
      </div></div>`;
    updAdd(); $("#pOv").classList.add("on"); sh.classList.add("on"); lock(true);
    setTimeout(() => $("#pAdd").focus({ preventScroll: true }), 60);
  }
  function updAdd() { const b = $("#pAdd"); if (curSize < 0) { b.textContent = "Elige una opción"; b.setAttribute("aria-disabled", "true"); } else { b.textContent = "Agregar · " + cop(cur.precios[curSize][1] * curQty); b.removeAttribute("aria-disabled"); } $("#pQ").textContent = curQty; }
  function cerrar() { $("#pOv").classList.remove("on"); $("#pSheet").classList.remove("on"); $("#pDrawer").classList.remove("on"); lock(false); if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }

  /* ---------- carrito ---------- */
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem("ab-cart") || "[]").filter(l => ALL.has(l.id)); } catch (e) {}
  const F = { nombre: "", cel: "", modo: "", dir: "", barrio: "", ref: "", sede: "julia", hora: "Lo antes posible", mesa: "", pago: "", notas: "" };
  try { const m = JSON.parse(localStorage.getItem("ab-cliente") || "{}"); ["nombre", "cel", "dir", "barrio"].forEach(k => F[k] = m[k] || ""); } catch (e) {}
  let step = 1, orderNo = null;
  const save = () => { try { localStorage.setItem("ab-cart", JSON.stringify(cart)); } catch (e) {} };
  const lineInfo = l => { const i = ALL.get(l.id), p = i.precios[l.size] || i.precios[0]; return { i, label: i.precios.length > 1 ? p[0] : "", unit: p[1] }; };
  const total = () => cart.reduce((a, l) => a + lineInfo(l).unit * l.qty, 0);
  const count = () => cart.reduce((a, l) => a + l.qty, 0);
  function agregar(id, size = 0, qty = 1) {
    const l = cart.find(x => x.id === id && x.size === size);
    l ? l.qty += qty : cart.push({ id, size, qty });
    save(); step = 1; render(); toast(`${ALL.get(id).nombre} agregada al pedido`);
  }
  const now = () => new Date(new Date().toLocaleString("en-US", { timeZone: "America/Bogota" }));
  const hhmm = d => { let h = d.getHours(), m = String(d.getMinutes()).padStart(2, "0"); const pm = h >= 12; h = h % 12 || 12; return `${h}:${m} ${pm ? "p. m." : "a. m."}`; };
  function horas() {
    const out = ["Lo antes posible"], d = now(); d.setMinutes(Math.ceil((d.getMinutes() + 25) / 15) * 15, 0, 0);
    if (d.getHours() < 17) d.setHours(17, 0, 0, 0);
    const fin = new Date(d); fin.setHours(23, 30, 0, 0);
    while (d <= fin && out.length < 30) { out.push(hhmm(d)); d.setMinutes(d.getMinutes() + 15); }
    return out;
  }
  const STEPS = ["Pedido", "Tus datos", "Ticket"];
  const stepper = () => `<ol class="p-steps" aria-label="Pasos">${STEPS.map((t, k) => `<li class="${k + 1 === step ? "on" : k + 1 < step ? "done" : ""}"><span>${String(k + 1).padStart(2, "0")}</span>${t}</li>`).join("")}</ol>`;
  const WA_ICON = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .3-3.3-.7-2.8-1.1-4.5-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.4 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.6-.1 1.1z"/></svg>`;
  function render() {
    listeners.forEach(f => f(count(), total()));
    $("#pDT").textContent = ["", "Tu pedido", "Tus datos", "Tu ticket", "¡Pedido listo!"][step];
    const body = $("#pBody"), foot = $("#pFoot");
    if (!cart.length && step < 4) { step = 1; $("#pDT").textContent = "Tu pedido"; body.innerHTML = `<p class="p-empty">Tu pedido está vacío.<br>Elige algo de la carta.</p>`; foot.innerHTML = ""; return; }
    const tot = `<div class="p-tot"><span>Total</span><span>${cop(total())}</span></div>`;
    const ab = abiertoAhora(), aviso = ab.abierto ? "" : `<p class="p-closed">${ab.texto} Puedes dejar tu pedido listo y lo preparamos cuando abramos.</p>`;
    if (step === 1) {
      body.innerHTML = stepper() + cart.map((l, k) => { const { i, label, unit } = lineInfo(l); return `<div class="p-ci">${thumb(i)}<div><b>${esc(i.nombre)}</b><small>${label ? label + " · " : ""}${cop(unit * l.qty)}</small></div><div class="p-qty"><button data-k="${k}" data-d="-1" aria-label="Quitar uno">−</button><output>${l.qty}</output><button data-k="${k}" data-d="1" aria-label="Sumar uno">+</button></div></div>`; }).join("");
      foot.innerHTML = `${aviso}${tot}<button class="p-btn p-btn-a" data-go="2">Continuar con mis datos →</button>`;
    } else if (step === 2) {
      const opt = (name, val, label, n = name) => `<label class="p-opt"><input type="radio" name="${n}" value="${val}" ${F[name] === val ? "checked" : ""}><span>${label}</span></label>`;
      const sedes = D.sedes.filter(s => s.id !== "yumbo").map(s => `<option value="${s.id}" ${F.sede === s.id ? "selected" : ""}>${s.nombre}</option>`).join("");
      body.innerHTML = stepper() + `<form class="p-ck" id="pCk" novalidate>
        <label class="p-fld"><span>Nombre *</span><input name="nombre" autocomplete="name" value="${esc(F.nombre)}" placeholder="¿A nombre de quién?"></label>
        <label class="p-fld"><span>Celular *</span><input name="cel" type="tel" inputmode="tel" autocomplete="tel" value="${esc(F.cel)}" placeholder="300 123 4567"></label>
        <fieldset class="p-fld"><legend>¿Cómo lo quieres? *</legend><div class="p-opts">${opt("modo", "domicilio", "Domicilio")}${opt("modo", "recoger", "Recoger")}${opt("modo", "mesa", "Comer aquí")}</div></fieldset>
        <div class="${F.modo === "domicilio" ? "" : "p-hide"}" data-show="domicilio" style="display:grid;gap:12px">
          <label class="p-fld"><span>Dirección *</span><input name="dir" autocomplete="street-address" value="${esc(F.dir)}" placeholder="Calle 5 Sur #10-20"></label>
          <div class="p-row2"><label class="p-fld"><span>Barrio *</span><input name="barrio" value="${esc(F.barrio)}" placeholder="La Julia"></label><label class="p-fld"><span>Referencia</span><input name="ref" value="${esc(F.ref)}" placeholder="Casa esquinera"></label></div>
        </div>
        <label class="p-fld ${F.modo === "recoger" || F.modo === "mesa" ? "" : "p-hide"}" data-show="recoger mesa"><span>Sede</span><select name="sede">${sedes}</select></label>
        <label class="p-fld ${F.modo === "recoger" ? "" : "p-hide"}" data-show="recoger"><span>¿A qué hora pasas?</span><select name="hora">${horas().map(h => `<option ${F.hora === h ? "selected" : ""}>${h}</option>`).join("")}</select></label>
        <label class="p-fld ${F.modo === "mesa" ? "" : "p-hide"}" data-show="mesa"><span>Mesa (si ya estás aquí)</span><input name="mesa" inputmode="numeric" value="${esc(F.mesa)}" placeholder="4"></label>
        <fieldset class="p-fld"><legend>¿Cómo vas a pagar? *</legend><div class="p-opts">${opt("pago", "Efectivo", "Efectivo")}${opt("pago", "Transferencia", "Transferencia")}${opt("pago", "Tarjeta", "Tarjeta")}</div></fieldset>
        <label class="p-fld"><span>Notas para la cocina</span><textarea name="notas" rows="2" placeholder="Sin cebolla, salsa aparte, término de la carne…">${esc(F.notas)}</textarea></label>
        <p class="p-err" id="pErr" role="alert"></p></form>`;
      foot.innerHTML = `${tot}<div class="p-two"><button class="p-btn p-btn-g" data-go="1">← Pedido</button><button class="p-btn p-btn-a" data-go="3">Ver mi ticket →</button></div>`;
    } else if (step === 3) {
      body.innerHTML = stepper() + `<div class="p-ticket" aria-label="Vista previa del ticket"><pre>${esc(ticket(false))}</pre></div><p class="p-note" style="text-align:center">Así le llega tu pedido al WhatsApp de Absurda.</p>`;
      foot.innerHTML = `<a class="p-btn p-btn-wa" id="pWa" href="https://wa.me/${D.whatsapp}?text=${encodeURIComponent(ticket(true))}" target="_blank" rel="noopener">${WA_ICON} Enviar ticket por WhatsApp</a><button class="p-btn p-btn-g" data-go="2">← Corregir datos</button><p class="p-note">Demo: en la versión final el ticket llega directo al WhatsApp de Absurda.</p>`;
    } else {
      body.innerHTML = `<div class="p-done"><p class="big">{ ${orderNo} }</p><h4>¡Listo, ${esc(F.nombre.split(" ")[0])}!</h4><p>Tu pedido <b>${orderNo}</b> se abrió en WhatsApp con todo el ticket. Solo dale enviar y Absurda te confirma.</p></div>`;
      foot.innerHTML = `<button class="p-btn p-btn-a" data-go="new">Hacer otro pedido</button>`;
    }
  }
  function leer() { const f = $("#pCk"); if (!f) return; const d = new FormData(f); Object.keys(F).forEach(k => { if (d.has(k)) F[k] = String(d.get(k)).trim(); }); }
  function validar() {
    leer(); const cel = F.cel.replace(/\D/g, "");
    const err = !F.nombre ? ["nombre", "Escribe tu nombre."] : cel.length < 10 ? ["cel", "Escribe un celular de 10 dígitos."] : !F.modo ? ["modo", "Elige domicilio, recoger o comer aquí."]
      : F.modo === "domicilio" && !F.dir ? ["dir", "Escribe la dirección del domicilio."] : F.modo === "domicilio" && !F.barrio ? ["barrio", "Escribe el barrio."] : !F.pago ? ["pago", "Elige cómo vas a pagar."] : null;
    if (err) { $("#pErr").textContent = err[1]; const el = $(`#pCk [name=${err[0]}]`); if (el) el.focus(); return false; }
    try { localStorage.setItem("ab-cliente", JSON.stringify({ nombre: F.nombre, cel: F.cel, dir: F.dir, barrio: F.barrio })); } catch (e) {}
    return true;
  }
  function ticket(wa) {
    const b = t => wa ? `*${t}*` : t, line = "━━━━━━━━━━━━━━━━", d = now();
    if (!orderNo) orderNo = "AB-" + String(Math.floor(Math.random() * 9000) + 1000);
    const items = cart.map(l => { const { i, label, unit } = lineInfo(l); return `• ${l.qty} × ${i.nombre}${label ? " (" + label + ")" : ""}\n   ${cop(unit * l.qty)}`; }).join("\n");
    const cel = F.cel.replace(/\D/g, "").replace(/^57(?=\d{10}$)/, "").replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");
    const sede = (D.sedes.find(s => s.id === F.sede) || D.sedes[0]).nombre;
    const entrega = F.modo === "domicilio" ? `🛵 ${b("Domicilio:")} ${F.dir}, ${F.barrio}${F.ref ? " (" + F.ref + ")" : ""}` : F.modo === "recoger" ? `🛍️ ${b("Recoger:")} sede ${sede} · ${F.hora}` : `🍽️ ${b("Comer aquí:")} sede ${sede}${F.mesa ? " · mesa " + F.mesa : ""}`;
    return [`🧾 ${b("PEDIDO " + orderNo)}`, `${b("Absurda Burger House")} · Buga`, `${d.toLocaleDateString("es-CO")} · ${hhmm(d)}`, line, items, line,
      `${b("TOTAL: " + cop(total()))}${F.modo === "domicilio" ? "\n+ domicilio (te lo confirmamos)" : ""}`, ...(abiertoAhora().abierto ? [] : ["⏰ Pedido dejado con el local cerrado: para cuando abran"]), line,
      `👤 ${b("Cliente:")} ${F.nombre}`, `📱 ${b("Celular:")} ${cel}`, entrega, `💳 ${b("Pago:")} ${F.pago}`, ...(F.notas ? [`📝 ${b("Notas:")} ${F.notas}`] : []), line, "Pedido hecho desde la página web"].join("\n");
  }
  function carrito() { lastFocus = document.activeElement; if (step === 4) { step = 1; render(); } $("#pOv").classList.add("on"); $("#pDrawer").classList.add("on"); lock(true); setTimeout(() => $("#pClose").focus({ preventScroll: true }), 60); }
  let tt; function toast(m) { const t = $("#pToast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 1800); }

  /* ---------- eventos ---------- */
  function enlazar() {
    const sh = $("#pSheet"), dr = $("#pDrawer");
    sh.addEventListener("click", e => {
      if (e.target.closest("[data-x]")) return cerrar();
      const s = e.target.closest(".p-size"); if (s) { curSize = +s.dataset.k; sh.querySelectorAll(".p-size").forEach(x => x.setAttribute("aria-checked", x === s)); return updAdd(); }
      const q = e.target.closest("[data-q]"); if (q) { curQty = Math.max(1, Math.min(20, curQty + +q.dataset.q)); return updAdd(); }
      if (e.target.closest("#pAdd")) { if (curSize < 0) { const pk = $("#pPick"); if (pk) { pk.classList.remove("p-shake"); void pk.offsetWidth; pk.classList.add("p-shake"); } sh.querySelector(".p-size").focus(); return; } agregar(cur.id, curSize, curQty); cerrar(); }
    });
    $("#pOv").addEventListener("click", cerrar);
    $("#pClose").addEventListener("click", cerrar);
    document.addEventListener("keydown", e => {
      if (!locked) return;
      if (e.key === "Escape") return cerrar();
      if (e.key !== "Tab") return;
      // mantener el foco dentro del panel abierto
      const box = $("#pSheet").classList.contains("on") ? $("#pSheet") : $("#pDrawer");
      const f = [...box.querySelectorAll("button,a[href],input,select,textarea,[tabindex]:not([tabindex='-1'])")].filter(x => !x.disabled && x.offsetParent !== null);
      if (!f.length) return; const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || !box.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (document.activeElement === last || !box.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
    });
    $("#pBody").addEventListener("click", e => { const b = e.target.closest("[data-d]"); if (!b) return; const l = cart[+b.dataset.k]; l.qty += +b.dataset.d; if (l.qty < 1) cart.splice(+b.dataset.k, 1); save(); render(); });
    $("#pBody").addEventListener("change", e => {
      if (e.target.name === "modo") { leer(); dr.querySelectorAll("[data-show]").forEach(x => x.classList.toggle("p-hide", !x.dataset.show.split(" ").includes(F.modo))); }
      const er = $("#pErr"); if (er) er.textContent = "";
    });
    $("#pFoot").addEventListener("click", e => {
      const g = e.target.closest("[data-go]");
      if (g) {
        const to = g.dataset.go;
        if (to === "new") { cart = []; save(); orderNo = null; step = 1; F.notas = ""; F.mesa = ""; render(); return; }
        if (step === 2 && to === "3" && !validar()) return;
        if (step === 2) leer();
        if (to === "2") orderNo = null;
        step = +to; render(); $("#pBody").scrollTop = 0; dr.scrollTop = 0; return;
      }
      if (e.target.closest("#pWa")) { step = 4; setTimeout(render, 300); }
    });
    dr.addEventListener("focusin", e => { const el = e.target; if (!el.closest("#pBody")) return; const f = $("#pFoot").getBoundingClientRect(), r = el.getBoundingClientRect(); if (r.bottom > f.top - 8 || r.top < 70) el.scrollIntoView({ block: "center" }); });
  }

  /* ---------- abierto ahora ---------- */
  function abiertoAhora() {
    const d = now(), r = D.horas[d.getDay()], m = d.getHours() * 60 + d.getMinutes();
    if (r && m >= r[0] && m < r[1]) return { abierto: true, texto: "Abierto ahora" };
    return { abierto: false, texto: d.getDay() === 2 || !r ? "Hoy cerrado · abrimos mañana a las 5 p. m." : m < (r ? r[0] : 0) ? "Abrimos hoy a las 5 p. m." : "Cerrado · abrimos a las 5 p. m." };
  }

  window.Pedido = {
    init(o = {}) { IMG = o.imgBase || IMG; montar(); enlazar(); render(); },
    abrir, carrito, agregar, cerrar, abiertoAhora, cop,
    items: () => [...ALL.values()],
    alCambiar(f) { listeners.push(f); f(count(), total()); }
  };
})();
