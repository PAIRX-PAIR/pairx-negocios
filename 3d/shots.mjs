// Capturas de las páginas del portafolio: vista de celular (carrusel del inicio) y de computador (/portafolio/).
// Con el sitio servido en http://localhost:5181 ->  node 3d/shots.mjs   ->  media/portafolio/<slug>.webp y <slug>-pc.webp
// Hay que volver a correrlo si cambia el diseño de alguna página del portafolio.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";

const root = fileURLToPath(new URL("..", import.meta.url));
const base = process.env.BASE || "http://localhost:5181";
const chrome = process.env.CHROME ||
  process.env.USERPROFILE + "/.cache/puppeteer/chrome-headless-shell/win64-154.0.8037.57/chrome-headless-shell-win64/chrome-headless-shell.exe";
const slugs = [...readFileSync(root + "portafolio/sitios.js", "utf8").matchAll(/"slug": "([^"]+)"/g)].map(m => m[1])
  .filter(s => !process.argv[2] || s === process.argv[2]); // node 3d/shots.mjs ropa -> solo esa
const sleep = ms => new Promise(r => setTimeout(r, ms));

const proc = spawn(chrome, ["--headless=new", "--user-data-dir=" + tmpdir() + "/shots-perfil", "--remote-debugging-port=9333", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
let target;
for (let i = 0; i < 50 && !target; i++) {
  await sleep(200);
  target = await fetch("http://127.0.0.1:9333/json/list").then(r => r.json()).then(l => l.find(t => t.type === "page")).catch(() => null);
}
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r, { once: true }));
let id = 0;
const pending = new Map();
ws.addEventListener("message", e => {
  const m = JSON.parse(e.data);
  if (!pending.has(m.id)) return;
  pending.get(m.id)(m);
  pending.delete(m.id);
});
const send = (method, params = {}) => new Promise((ok, fail) => {
  pending.set(++id, m => m.error ? fail(new Error(method + ": " + m.error.message)) : ok(m.result));
  ws.send(JSON.stringify({ id, method, params }));
});

const tmp = mkdtempSync(tmpdir() + "/shots-");
const portada = readdirSync(root + "media/hero").map(f => f.replace(".webp", "")).filter(s => slugs.includes(s)); // las de la laptop del inicio
// Los demos ya no tienen scroll: la imagen larga se arma apilando pantallas
const views = [
  { dir: "portafolio", suffix: "", width: 390, height: 844, scale: 1.5, mobile: true, tall: 1900, quality: 78, slugs },
  { dir: "portafolio", suffix: "-pc", width: 1440, height: 900, scale: 2 / 3, mobile: false, tall: 3800, quality: 74, slugs },
  { dir: "hero", suffix: "", width: 1280, height: 800, scale: 0.8, mobile: false, tall: 800, quality: 82, slugs: portada },
];
// Hora fija (martes 10:30) para que ninguna captura salga con "Cerrado ahora"
await send("Page.enable");
await send("Page.addScriptToEvaluateOnNewDocument", { source: `(()=>{const D=Date,t=new D(2026,11,8,10,30).getTime();
  window.Date=class extends D{constructor(...a){super(...(a.length?a:[t]))}static now(){return t}};})()` });
const run = async expression => (await send("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression })).result.value;
for (const v of views) for (const slug of v.slugs) {
  await send("Emulation.setDeviceMetricsOverride", { width: v.width, height: v.height, deviceScaleFactor: v.scale, mobile: v.mobile });
  await send("Page.navigate", { url: `${base}/portafolio/${slug}/?preview` });
  await sleep(3000);
  // El aviso "ejemplo ilustrativo" se quita de la pantalla: la sección ya dice que son negocios ficticios
  await run(`(async()=>{ for (const e of document.body.children) if (e.textContent.trim().startsWith("Ejemplo")) e.style.display = "none"; await document.fonts.ready; dispatchEvent(new Event("resize")); })()`);
  await run(`document.querySelectorAll(".mx-pasos").forEach(e => e.style.display = "none")`);
  if (slug === "barberia") { await run("window.PairxEscenas && PairxEscenas.ir(1)"); await sleep(1800); }
  await sleep(1200);
  const total = await run("window.PairxModulos ? PairxModulos.grupos.length : window.PairxEscenas ? PairxEscenas.total : 1");
  const n = Math.min(total, Math.ceil(v.tall / v.height)), partes = [];
  for (let k = 0; k < n; k++) {
    if (k) { await run(`window.PairxModulos ? PairxModulos.mostrar(${k}, 0) : PairxEscenas.ir(${k})`); await sleep(1800); }
    const { data } = await send("Page.captureScreenshot", { format: "png" });
    partes.push(`${tmp}/${slug}${v.suffix}-${k}.png`);
    writeFileSync(partes[k], Buffer.from(data, "base64"));
  }
  const ancho = Math.round(v.width * v.scale), alto = Math.min(Math.round(v.tall * v.scale), Math.round(v.height * v.scale) * n);
  const filtro = (n > 1 ? `vstack=inputs=${n},` : "") + `scale=${ancho}:-1,crop=${ancho}:${alto}:0:0`;
  const out = `${root}media/${v.dir}/${slug}${v.suffix}.webp`;
  const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...partes.flatMap(p => ["-i", p]), "-filter_complex", filtro, "-frames:v", "1", "-c:v", "libwebp", "-quality", String(v.quality), out]);
  if (r.status) throw new Error(slug + ": " + r.stderr);
  console.log(v.dir + "/" + slug + v.suffix, n + " pantallas");
}
ws.close(); proc.kill();
