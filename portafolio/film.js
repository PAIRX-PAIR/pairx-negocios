/* Video que sigue el scroll para las demos de PairX.
   <div id="story" data-clips="url url" data-largo="120"> ... <canvas></canvas> <div class="ch" data-a="0" data-b="1">
   data-a y data-b van en "clips": 1.5 = mitad del segundo video. */
(function () {
  "use strict";
  var story = document.getElementById("story"); if (!story) return;
  var stage = story.querySelector(".stage"), cv = story.querySelector("canvas"), cx = cv.getContext("2d");
  var urls = story.dataset.clips.split(" "), N = urls.length;
  var chs = [].slice.call(story.querySelectorAll(".ch")), hint = story.querySelector(".hint"), bar = story.querySelector(".bar i");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, small = Math.min(innerWidth, innerHeight) < 700;
  var frames = [], cache = new Map(), loading = new Set(), last = "", sm = null, prev = 0, started = {}, booted = false;
  story.style.height = Math.min(260, (+story.dataset.largo || 110) * N + 100) + "vh";

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function ease(v) { return 1 - Math.pow(1 - clamp(v, 0, 1), 3); }
  function size() { var d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(cv.clientWidth * d); cv.height = Math.round(cv.clientHeight * d); last = ""; }

  function demux(buf) {
    return new Promise(function (ok, fail) {
      var file = MP4Box.createFile();
      file.onError = fail;
      file.onReady = function (info) {
        var track = info.videoTracks[0], desc, samples = [];
        file.getTrackById(track.id).mdia.minf.stbl.stsd.entries.some(function (e) {
          var b = e.avcC || e.hvcC; if (!b) return false;
          var st = new DataStream(undefined, 0, DataStream.BIG_ENDIAN); b.write(st); desc = new Uint8Array(st.buffer, 8); return true;
        });
        file.onSamples = function (i, u, l) { samples.push.apply(samples, l); if (samples.length >= track.nb_samples) ok({ track: track, samples: samples, desc: desc }); };
        file.setExtractionOptions(track.id, null, { nbSamples: 1e6 }); file.start();
      };
      buf.fileStart = 0; file.appendBuffer(buf); file.flush();
    });
  }
  function load(i) {
    if (started[i]) return started[i];
    return (started[i] = (async function () {
      var res = await fetch(urls[i], { mode: "cors" }); if (!res.ok) return;
      var d = await demux(await res.arrayBuffer()), w = small ? 1120 : 1600, h = small ? 630 : 900;
      var big = new OffscreenCanvas(w, h), bx = big.getContext("2d"), out = [];
      var dec = new VideoDecoder({ output: function (f) { bx.drawImage(f, 0, 0, w, h); var ts = f.timestamp; f.close(); out.push({ ts: ts, blob: big.convertToBlob({ type: "image/jpeg", quality: 0.85 }) }); }, error: function () {} });
      dec.configure({ codec: d.track.codec, codedWidth: d.track.video.width, codedHeight: d.track.video.height, description: d.desc });
      d.samples.forEach(function (s) { dec.decode(new EncodedVideoChunk({ type: s.is_sync ? "key" : "delta", timestamp: Math.round(s.cts * 1e6 / s.timescale), data: s.data })); });
      await dec.flush(); dec.close();
      out.sort(function (a, b) { return a.ts - b.ts; });
      frames[i] = await Promise.all(out.map(function (f) { return f.blob; })); last = "";
    })().catch(function () {}));
  }
  async function boot() {
    if (typeof VideoDecoder === "undefined" || typeof MP4Box === "undefined" || reduce) return; /* sin soporte: quedan la foto y los textos */
    booted = true;
    for (var i = 0; i < N; i++) await load(i);
  }
  function want(c, i) {
    var list = frames[c], key = c * 1000 + i;
    for (var k = Math.max(0, i - 4); k <= Math.min(list.length - 1, i + 10); k++) (function (k, id) {
      if (cache.has(id) || loading.has(id)) return; loading.add(id);
      createImageBitmap(list[k]).then(function (b) { loading.delete(id); cache.set(id, b); while (cache.size > 48) { var old = cache.keys().next().value; cache.get(old).close(); cache.delete(old); } });
    })(k, c * 1000 + k);
    for (var n = 0; n < 40; n++) { if (cache.has(key - n)) return key - n; if (cache.has(key + n)) return key + n; }
    return null;
  }
  function draw(now) {
    var dt = Math.min(0.05, (now - prev) / 1000 || 0.016); prev = now;
    var top = parseFloat(getComputedStyle(stage).top) || 0;
    var p = clamp((top - story.getBoundingClientRect().top) / (story.offsetHeight - stage.offsetHeight), 0, 1);
    var tt = p * N;
    sm = reduce || sm === null ? tt : sm + (tt - sm) * (1 - Math.exp(-dt * 6)); if (Math.abs(tt - sm) < 0.001) sm = tt;
    var c = Math.min(N - 1, Math.floor(sm));
    if (booted && !frames[c]) load(c); /* primero el video que se está viendo */
    if (frames[c]) {
      var id = want(c, Math.round((sm - c) * (frames[c].length - 1)));
      var ax = +story.dataset.ax || 0.5, m = story.dataset.axm; /* celular: "inicio,final" sigue al sujeto */
      if (m && cv.width < cv.height) { m = m.split(","); ax = +m[0] + (m[1] - m[0]) * clamp((sm / N - 0.6) / 0.25, 0, 1); }
      var mark = id + ":" + ax.toFixed(3);
      if (id !== null && mark !== last) {
        var b = cache.get(id), k = Math.max(cv.width / b.width, cv.height / b.height);
        cx.drawImage(b, (cv.width - b.width * k) * ax, (cv.height - b.height * k) / 2, b.width * k, b.height * k);
        last = mark; cv.style.opacity = 1;
      }
    }
    chs.forEach(function (el) {
      var a = +el.dataset.a, z = +el.dataset.b, v = Math.min(a <= 0 ? 1 : ease((sm - a) / 0.18), z >= N ? 1 : 1 - ease((sm - z) / 0.14));
      el.style.opacity = v; el.style.visibility = v > 0.01 ? "visible" : "hidden"; el.style.transform = "translateY(" + (1 - v) * 18 + "px)";
    });
    if (hint) hint.style.opacity = 1 - p * 14;
    if (bar) bar.style.transform = "scaleX(" + p + ")";
    requestAnimationFrame(draw);
  }
  addEventListener("resize", size); size(); requestAnimationFrame(draw); boot();
})();
