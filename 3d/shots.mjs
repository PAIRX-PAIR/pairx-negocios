// Capturas de las páginas del portafolio: vista de celular (carrusel del inicio) y de computador (/portafolio/).
// Con el sitio servido en http://localhost:5181 ->  node 3d/shots.mjs   ->  media/portafolio/<slug>.webp y <slug>-pc.webp
// Hay que volver a correrlo si cambia el diseño de alguna página del portafolio.
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const base = process.env.BASE || "http://localhost:5181";
const chrome = process.env.CHROME ||
  process.env.USERPROFILE + "/.cache/puppeteer/chrome-headless-shell/win64-154.0.8037.57/chrome-headless-shell-win64/chrome-headless-shell.exe";
const slugs = [...readFileSync(root + "portafolio/sitios.js", "utf8").matchAll(/"slug": "([^"]+)"/g)].map(m => m[1])
  .filter(s => !process.argv[2] || s === process.argv[2]); // node 3d/shots.mjs ropa -> solo esa
const sleep = ms => new Promise(r => setTimeout(r, ms));

const proc = spawn(chrome, ["--remote-debugging-port=9333", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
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

const views = [
  { suffix: "", width: 390, height: 844, scale: 1.5, mobile: true, tall: 1900, quality: 78 },
  { suffix: "-pc", width: 1440, height: 900, scale: 2 / 3, mobile: false, tall: 3800, quality: 74 },
];
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
mkdirSync(root + "media/portafolio", { recursive: true });
// Hora fija (martes 10:30) para que ninguna captura salga con "Cerrado ahora"
await send("Page.enable");
await send("Page.addScriptToEvaluateOnNewDocument", { source: `(()=>{const D=Date,t=new D(2026,11,8,10,30).getTime();
  window.Date=class extends D{constructor(...a){super(...(a.length?a:[t]))}static now(){return t}};})()` });
for (const v of views) for (const slug of slugs) {
  await send("Emulation.setDeviceMetricsOverride", { width: v.width, height: v.height, deviceScaleFactor: v.scale, mobile: v.mobile });
  await send("Page.navigate", { url: `${base}/portafolio/${slug}/?preview` });
  await sleep(2500);
  // El aviso "ejemplo ilustrativo" se quita de la pantalla: la sección ya dice que son negocios ficticios
  await send("Runtime.evaluate", { awaitPromise: true, expression: `(async()=>{
    for (const e of document.body.children) if (e.textContent.trim().startsWith("Ejemplo ilustrativo")) e.style.display = "none";
    await document.fonts.ready;
  })()` });
  await sleep(900);
  const { data } = await send("Page.captureScreenshot", { format: "webp", quality: v.quality, captureBeyondViewport: true, clip: { x: 0, y: 0, width: v.width, height: v.tall, scale: 1 } });
  writeFileSync(`${root}media/portafolio/${slug}${v.suffix}.webp`, Buffer.from(data, "base64"));
  console.log(slug + v.suffix, Math.round(data.length * 0.75 / 1024) + " KB");
}
ws.close();
proc.kill();
