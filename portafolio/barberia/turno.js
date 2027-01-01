"use strict";
{
const PAIRX = "573106995632";
const BARBEROS = [
  { id: "yeison", n: "Yeison", s: "Fade y rizos", f: "#B8893A", t: "#141821", b: "#141821", bt: "#F1EEE8" },
  { id: "abel", n: "Abel", s: "Corte clásico y navaja", f: "#0F141E", t: "#F1EEE8", b: "#B8893A", bt: "#141821" },
  { id: "dayana", n: "Dayana", s: "Tijera y pelo largo", f: "#E2DBCD", t: "#141821", b: "#141821", bt: "#F1EEE8" },
  { id: "wilmar", n: "Wilmar", s: "Barba y afeitada", f: "#433A2D", t: "#F1EEE8", b: "#B8893A", bt: "#141821" },
  { id: "teo", n: "Teo", s: "Primer corte y niños", f: "#2C3B57", t: "#F1EEE8", b: "#B8893A", bt: "#141821" },
];
/* precios: los mismos de los recibos de la página */
const SERVICIOS = [
  { id: "clasico", n: "Corte clásico", d: "Tijera y raya al lado", m: 40, p: 25000 },
  { id: "fade", n: "Fade", d: "Bajo o alto, a máquina", m: 45, p: 30000 },
  { id: "cortebarba", n: "Corte + barba", d: "Los dos de una vez", m: 60, p: 40000 },
  { id: "perfilado", n: "Perfilado de barba", d: "Líneas limpias", m: 25, p: 15000 },
  { id: "afeitada", n: "Afeitada clásica", d: "Espuma y navaja", m: 40, p: 22000 },
  { id: "mascarilla", n: "Mascarilla negra", d: "Limpieza de cara", m: 20, p: 15000 },
];
const HORAS = [540, 600, 660, 690, 840, 900, 930, 990, 1020, 1080, 1140];
/* lunes a viernes de 10 a 8, sábados de 9 a 7 */
const abierto = (d) => (d.getDay() === 6 ? [540, 1140] : [600, 1200]);
const D = document.getElementById("cita"), $ = (q) => D.querySelector(q);
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
const plata = (v) => "$" + String(v).replace(/\B(?=(\d{3})+$)/g, ".");
const QUIETO = matchMedia("(prefers-reduced-motion: reduce)");
const ms = (n) => (QUIETO.matches ? 0 : n);
const espera = (n) => new Promise((r) => setTimeout(r, ms(n)));
const hora = (m) => { const h = Math.floor(m / 60); return [(h % 12 || 12) + ":" + String(m % 60).padStart(2, "0"), h < 12 ? "a.\u00a0m." : "p.\u00a0m."]; };
const dias = () => { const o = []; for (let k = 0; o.length < 6; k++) { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + k); if (d.getDay() !== 0) o.push(d); } return o; };
const larga = (d) => d.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" }).replace(",", "");
/* Horas tomadas de ejemplo: siempre las mismas para un barbero y un día. Una agenda real las pide al servidor. */
const tomada = (b, d, m) => { let h = 7; for (const c of b + d.getDate() + "/" + m) h = (h * 31 + c.charCodeAt(0)) % 9973; return (h * 7919 % 9973) % 100 < 30; };
const libre = (d, m) => {
  const ya = new Date(), hoy = d.toDateString() === ya.toDateString();
  return !tomada(BARBEROS[st.b].id, d, m) && m >= abierto(d)[0] && m + SERVICIOS[st.s].m <= abierto(d)[1] && !(hoy && m < ya.getHours() * 60 + ya.getMinutes() + 30);
};
const nueva = () => ({ b: 0, s: -1, d: null, h: null, nom: "" });
let st = nueva(), paso = 0, ocupado = false;

const wa = (t) => "https://wa.me/" + PAIRX + "?text=" + encodeURIComponent(t);

/* ---------- transición: dos mitades que se cierran por el filo y se abren al revés ---------- */
async function corte(texto, color, tinta, cambia) {
  if (ocupado) return; ocupado = true;
  const c = $(".corte"), [a, b] = c.children;
  c.style.setProperty("--cf", color); c.style.setProperty("--ct", tinta); c.style.setProperty("--n", Math.max(6, texto.length));
  for (const m of [a, b]) m.firstElementChild.textContent = texto;
  if (!QUIETO.matches) {
    c.style.visibility = "visible";
    const anda = (e, x0, x1, t, ez) => e.animate([{ transform: `translate(${x0}%,${-x0 * .16}%)` }, { transform: `translate(${x1}%,${-x1 * .16}%)` }], { duration: t, easing: ez, fill: "both" });
    anda(a, 104, 0, 420, "cubic-bezier(.6,0,.2,1)"); anda(b, -104, 0, 420, "cubic-bezier(.6,0,.2,1)");
    await espera(430); cambia(); await espera(520);
    anda(a, 0, -104, 460, "cubic-bezier(.7,0,.3,1)"); anda(b, 0, 104, 460, "cubic-bezier(.7,0,.3,1)");
    await espera(470); c.style.visibility = "";
  } else cambia();
  ocupado = false;
}
const entra = (e, k = 0, y = 26) => e.animate([{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: "none" }], { duration: ms(480), delay: ms(k), easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });

/* ---------- chat ---------- */
const hilo = $(".hilo");
const baja = () => { hilo.scrollTop = hilo.scrollHeight; };
function globo(texto, yo) { const g = el("div", "gl" + (yo ? " yo" : "")); if (texto) g.append(el("p", null, texto)); hilo.append(g); entra(g, 0, 16); baja(); return g; }
async function escribiendo(t) { const g = el("div", "gl esc"); g.append(el("s"), el("s"), el("s")); hilo.append(g); baja(); await espera(t); g.remove(); }
async function saludo() {
  const g = globo("¡Hola! Aquí escoges con quién, qué te haces y a qué hora. Toma menos de un minuto.");
  const b = el("button", null, "Apartar mi silla"); b.type = "button"; b.className = "agendar"; b.onclick = () => abrir(); g.append(b); baja();
  if (!D.contains(document.activeElement) || document.activeElement === D || document.activeElement.disabled) b.focus({ preventScroll: true });
}
$(".ch-pie").addEventListener("submit", async (e) => {
  e.preventDefault(); const p = $(".borrador"); if (!p.textContent) return;
  globo(p.textContent, true); p.textContent = ""; e.target.querySelector("button").disabled = true;
  await espera(350); await escribiendo(900); saludo();
});
function abrir() { const b = st.b; st = nueva(); st.b = b; corte("Harlow & Sons", "#0F141E", "#F1EEE8", () => { $(".chat").hidden = true; $(".web").hidden = false; ir(1); }); }

/* ---------- pasos ---------- */
function tema() { const b = BARBEROS[st.b], w = $(".web").style; w.setProperty("--f", b.f); w.setProperty("--t", b.t); w.setProperty("--b", b.b); w.setProperty("--bt", b.bt); }
function foto(src, alt) { const i = el("img"); i.src = "i/" + src + ".webp"; i.alt = alt; i.draggable = false; return i; }
function nombron() {
  const n = $(".nombron"), i = n.firstElementChild, caja = $(".escena").clientWidth - 2 * n.offsetLeft; i.textContent = bCita().n;
  n.style.fontSize = "100px"; const w = i.getBoundingClientRect().width; if (w) n.style.fontSize = Math.min(100 * caja / w * .97, $(".escena").clientHeight * .36) + "px";
}
function grupo(c, etiqueta) { const g = el("div", c); g.setAttribute("role", "radiogroup"); g.setAttribute("aria-label", etiqueta); return g; }
function opcion(c, on, f) { const b = el("button", c); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", on); b.onclick = () => { for (const o of b.closest("[data-uno]").querySelectorAll("[role=radio]")) o.setAttribute("aria-checked", o === b); f(b); }; return b; }
function pri(t, f, off) { const b = el("button", "pri"); b.type = "button"; b.append(el("span", null, t)); b.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12 5l7 7-7 7"/></svg>'); b.disabled = !!off; b.onclick = f; return b; }
function dicho(a, b, f) { $(".dicho")?.remove(); const d = el("div", "dicho"); d.append(el("b", null, a)); if (b) { const k = el("button", null, b); k.type = "button"; k.onclick = f; d.append(k); } $(".escena").append(d); entra(d, 120); }

function ir(n) {
  paso = n; const w = $(".web"), p = $(".panel"); w.dataset.c = n; tema();
  $(".cuenta").textContent = n + " de 4"; p.replaceChildren(); $(".figura").replaceChildren(); $(".dicho")?.remove();
  [, uno, dos, tres, cuatro][n](p); nombron(); p.scrollTop = 0; p.focus({ preventScroll: true });
  [...p.children].forEach((e, i) => entra(e, 60 * i));
}
const bCita = () => BARBEROS[st.b];

function uno(p) {
  const q = el("p", "quien"), g = grupo("nums", "Escoge tu barbero"); g.dataset.uno = "";
  const pone = () => { q.replaceChildren(el("b", null, "Silla " + (st.b + 1)), el("span", null, bCita().s)); };
  BARBEROS.forEach((b, i) => { const o = opcion("", i === st.b, () => cambia(i)); o.setAttribute("aria-label", "Silla " + (i + 1) + ", " + b.n + ", " + b.s); o.append(el("span", "num", i + 1)); g.append(o); });
  const go = pri("Con " + bCita().n, () => corte("Con " + bCita().n, bCita().b, bCita().bt, () => ir(2)));
  function cambia(i) {
    if (i === st.b) return; const s = i > st.b ? 1 : -1, v = $(".figura").lastElementChild; st.b = i; tema(); pone(); go.firstElementChild.textContent = "Con " + bCita().n;
    v.animate([{ transform: "none" }, { transform: `translateX(${-70 * s}%) rotate(${-7 * s}deg)`, opacity: 0 }], { duration: ms(340), easing: "ease-in", fill: "both" }); setTimeout(() => v.remove(), ms(340));
    const f = foto(bCita().id, bCita().n + ", barbero de ejemplo en 3D"); $(".figura").append(f);
    f.animate([{ transform: `translateX(${70 * s}%) rotate(${7 * s}deg)` }, { transform: "none" }], { duration: ms(620), easing: "cubic-bezier(.2,.9,.25,1)", fill: "backwards" });
    nombron(); $(".nombron").firstElementChild.animate([{ transform: `translateX(${40 * s}%)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: ms(620), easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    q.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms(400) });
  }
  const pasa = (k) => { const i = st.b + k; if (i >= 0 && i < BARBEROS.length) g.children[i].click(); };
  g.onkeydown = (e) => { const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); pasa(k); g.children[st.b].focus(); } };
  let x0 = null; const F = $(".figura"); F.style.touchAction = "pan-y"; F.onpointerdown = (e) => { x0 = e.clientX; }; F.onpointerup = (e) => { if (x0 != null && paso === 1 && Math.abs(e.clientX - x0) > 40) pasa(e.clientX < x0 ? 1 : -1); x0 = null; };
  pone(); $(".figura").append(foto(bCita().id, bCita().n + ", barbero de ejemplo en 3D")); entra($(".figura").lastElementChild, 80, 60);
  p.append(q, g, go);
}

function dos(p) {
  const F = $(".figura"), img = foto("c-" + (st.s < 0 ? "antes" : SERVICIOS[st.s].id), "Cliente de ejemplo en 3D: así queda con el servicio escogido"); F.append(img);
  for (const s of SERVICIOS) new Image().src = "i/c-" + s.id + ".webp";
  const l = grupo("lis", "Escoge el servicio"); l.dataset.uno = "";
  const go = pri(st.s < 0 ? "Escoge un servicio" : "Seguir · " + plata(SERVICIOS[st.s].p), () => ir(3), st.s < 0);
  SERVICIOS.forEach((s, i) => {
    const o = opcion("ser", i === st.s, () => { if (st.s === i) return; st.s = i; st.h = null; go.disabled = false; go.firstElementChild.textContent = "Seguir · " + plata(s.p); pasaFilo(s.id); });
    o.append(el("b", null, s.n), el("small", null, s.d + " · " + s.m + "\u00a0min"), el("span", "num", plata(s.p))); l.append(o);
  });
  /* la navaja baja por la cabeza y debajo queda el corte nuevo */
  function pasaFilo(id) {
    const v = F.querySelector("img:last-of-type"), n = foto("c-" + id, v.alt), T = ms(900), ez = "cubic-bezier(.45,0,.3,1)"; F.append(n); F.querySelector(".barrido")?.remove();
    const k = (y) => `polygon(0 -20%,100% -20%,100% ${y - 8}%,0 ${y + 8}%)`;
    n.animate([{ clipPath: k(-12) }, { clipPath: k(112) }], { duration: T, easing: ez, fill: "backwards" });
    const r = el("div", "barrido"), h = F.clientHeight; if (T) { F.append(r); r.animate([{ transform: `translateY(${h * .2 - h * .12}px)` }, { transform: `translateY(${h * .2 + h * 1.12}px)` }], { duration: T, easing: ez, fill: "both" }); }
    setTimeout(() => { r.remove(); for (const i of [...F.querySelectorAll("img")]) if (i !== F.querySelector("img:last-of-type")) i.remove(); }, T + 20);
  }
  dicho(bCita().n, "Cambiar", () => ir(1));
  p.append(el("h3", null, "¿Qué te hacemos?"), l, go);
}

function tres(p) {
  const D = dias(); if (!st.d || !D.some((d) => +d === +st.d)) st.d = D.find((d) => HORAS.filter((m) => libre(d, m)).length > 3) || D[0];
  $(".figura").append(foto(bCita().id, "")); dicho(bCita().n, SERVICIOS[st.s].n, () => ir(2));
  const g = grupo("dias", "Día"), c = el("div", "cuerpo"), go = pri("Escoge la hora", () => ir(4), true); g.dataset.uno = "";
  D.forEach((d) => { const o = opcion("dia", +d === +st.d, () => { st.d = d; st.h = null; pinta(true); }); o.setAttribute("aria-label", larga(d)); o.append(el("small", null, d.toLocaleDateString("es-CO", { weekday: "short" }).replace(".", "")), el("span", "num", d.getDate())); g.append(o); });
  const H = el("div"); H.dataset.uno = "";
  function pinta(mueve) {
    H.replaceChildren();
    for (const [t, hs] of [["Mañana", HORAS.filter((m) => m < 720)], ["Tarde", HORAS.filter((m) => m >= 720)]]) {
      const r = grupo("hrs", t); hs.forEach((m, i) => { const ok = libre(st.d, m), o = opcion("hr", m === st.h, () => { st.h = m; listo(); }); o.append(hora(m)[0]); o.setAttribute("aria-label", hora(m).join(" ") + (ok ? "" : ", ocupada")); o.disabled = !ok; r.append(o); if (mueve) entra(o, i * 25, 10); }); H.append(el("h4", null, t), r);
    }
    H.append(el("p", "peq", "Las horas tachadas son de ejemplo.")); listo();
  }
  function listo() { go.disabled = st.h == null; go.firstElementChild.textContent = st.h == null ? "Escoge la hora" : "Seguir · " + hora(st.h).join(" "); }
  pinta(); c.append(g, H); p.append(el("h3", null, "¿Cuándo vienes?"), c, go);
}

function tiquete() {
  const b = bCita(), s = SERVICIOS[st.s], [h, m] = hora(st.h), t = el("div", "rec"), a = el("div", "arr"), ho = el("p", "hora", h), p = el("div", "pap"), dl = el("dl"); t.style.setProperty("--f", b.f); t.style.setProperty("--t", b.t);
  ho.append(el("small", null, m)); a.append(el("p", "con", "Con " + b.n), ho, foto(b.id, ""));
  const fila = (k, v, c) => dl.append(el("dt", c, k), el("dd", c, v));
  fila("Día", larga(st.d)); fila("Servicio", s.n); if (st.nom) fila("Nombre", st.nom); fila("TOTAL", plata(s.p), "tot");
  p.append(el("header", null, "HARLOW & SONS"), dl); t.append(a, p); return t;
}
function cuatro(p) {
  const nom = st.nom; st.nom = ""; const t = tiquete(); st.nom = nom;
  $(".figura").append(foto(bCita().id, "")); dicho(bCita().n, "Cambiar hora", () => ir(3));
  const l = el("label", "cam", "¿A nombre de quién?"), i = el("input"), mal = el("p", "mal"); i.maxLength = 30; i.autocomplete = "given-name"; i.value = nom; i.id = "nombre"; mal.id = "mal"; mal.setAttribute("role", "alert"); i.setAttribute("aria-describedby", "mal"); l.append(i);
  i.oninput = () => { st.nom = i.value.replace(/\s+/g, " ").trim().slice(0, 30); i.removeAttribute("aria-invalid"); mal.textContent = ""; };
  const fin = () => { if (!st.nom) { i.setAttribute("aria-invalid", "true"); mal.textContent = "Escribe tu nombre para guardar la silla."; i.focus(); return; } confirma(); };
  i.onkeydown = (e) => { if (e.key === "Enter") fin(); };
  const c = el("div", "cuerpo"); c.append(t, l, mal); if (!QUIETO.matches) t.lastElementChild.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 900, delay: 260, easing: "steps(14)", fill: "backwards" }); p.append(el("h3", null, "Revisa tu turno"), c, pri("Confirmar turno", fin));
}
function confirma() {
  if (ocupado || paso !== 4) return; paso = 0; // un solo envío aunque toquen varias veces
  const b = bCita();
  corte("Listo", "#B8893A", "#141821", () => {
    $(".web").hidden = true; $(".chat").hidden = false; $(".ch-pie").hidden = true;
    const g = el("div", "gl yo ti"); g.append(tiquete(), el("p", null, "Mi turno: " + SERVICIOS[st.s].n + " con " + b.n + ", " + larga(st.d) + " a las " + hora(st.h).join(" "))); hilo.append(g); baja();
  }).then(async () => {
    await escribiendo(1000); globo("Listo, " + st.nom + ". Te esperamos en la silla " + (st.b + 1) + ". Si necesitas moverla, escríbenos por aquí.");
    await espera(500); const f = el("div", "fin"), a = el("a", "pri", "Quiero una página así"), l = el("div"), w = el("a", "lk", "Enviarlo por WhatsApp"), o = el("button", "lk", "Apartar otro");
    a.href = wa("Hola, quiero una página como la de Harlow & Sons, con turnos."); w.href = wa("Hola Harlow & Sons, quiero un turno: " + SERVICIOS[st.s].n + " con " + b.n + ", " + larga(st.d) + " a las " + hora(st.h).join(" ") + "."); for (const k of [a, w]) { k.target = "_blank"; k.rel = "noopener"; }
    o.type = "button"; o.onclick = () => { f.remove(); abrir(); }; l.append(w, o); f.append(el("p", null, "Es una muestra: no se guardó ni se envió nada."), a, l); $(".chat").append(f); entra(f); baja();
  });
}
$(".atras").onclick = () => { if (ocupado) return; paso > 1 ? ir(paso - 1) : D.close(); };
for (const c of D.querySelectorAll(".cierra")) c.onclick = () => D.close();
addEventListener("resize", () => { if (D.open && paso && !$(".web").hidden) nombron(); });

/* ---------- entrada desde la página ---------- */
function muestra(chat, b = 0) {
  st = nueva(); st.b = b; paso = 0; hilo.replaceChildren(); $(".fin")?.remove(); $(".ch-pie").hidden = !chat; $(".ch-pie button").disabled = false; $(".borrador").textContent = "Hola, quiero un turno";
  $(".chat").hidden = !chat; $(".web").hidden = chat; if (!D.open) D.showModal(); document.documentElement.style.overflow = "hidden";
  for (const x of BARBEROS) new Image().src = "i/" + x.id + ".webp";
  if (chat) globo("Así empieza en el chat de la barbería. Toca enviar.").classList.add("avisa"); else ir(1);
}
D.addEventListener("close", () => { paso = 0; document.documentElement.style.overflow = ""; if (location.hash === "#chat") history.replaceState(null, "", location.pathname); });
document.addEventListener("click", (e) => {
  const a = e.target.closest("[data-turno],a[href*='quiero%20reservar']"); if (!a || D.contains(a) || a.hasAttribute("data-wa")) return;
  e.preventDefault(); muestra(a.dataset.turno === "chat", +a.dataset.b || 0);
});
if (location.hash === "#chat") muestra(true);
}
