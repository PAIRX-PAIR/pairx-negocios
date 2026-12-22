/* PairX v3: gelatina, selectores tipo iOS, inclinación 3D y el cubo de cristal de la portada */
(function () {
  "use strict";
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var raton = matchMedia("(hover:hover) and (pointer:fine)").matches;
  var celular = matchMedia("(max-width:900px)");
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Gelatina al soltar ---------- */
  function temblar(el) {
    if (quieto || !el) return;
    el.classList.remove("jelly"); void el.offsetWidth; el.classList.add("jelly");
    setTimeout(function () { el.classList.remove("jelly"); }, 820);
  }
  document.addEventListener("click", function (e) {
    temblar(e.target.closest(".btn,.chip,.tab,.rail-ctl button,.combo-tag,.row,.serv,.apps-play"));
  });
  $$(".hero h1 .wi").forEach(function (w) { w.addEventListener("pointerenter", function () { if (!w.classList.contains("jelly")) temblar(w); }); });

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

  /* ---------- Los teléfonos se estiran como gelatina al deslizar ---------- */
  (function () {
    var r = $("#reel"); if (!r || quieto) return;
    var x = r.scrollLeft, v = 0, s = 0, id = 0;
    function paso() {
      var dx = r.scrollLeft - x; x = r.scrollLeft;
      v += (Math.max(-9, Math.min(9, dx * .35)) - s) * .16; v *= .8; s += v;
      var quietud = Math.abs(s) < .03 && Math.abs(v) < .03 && !dx;
      $$(".work", r).forEach(function (w) { w.style.transform = quietud ? "" : "skewX(" + s.toFixed(2) + "deg)"; });
      id = quietud ? 0 : requestAnimationFrame(paso);
    }
    r.addEventListener("scroll", function () { if (!id) id = requestAnimationFrame(paso); }, { passive: true });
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

  /* ---------- Inclinación 3D de las tarjetas con el cursor ---------- */
  if (!quieto && raton) $$(".pcard,.serv,.suite-card,.row,.step").forEach(function (el) {
    el.classList.add("tilt");
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      var g = Math.min(1, Math.hypot(x, y) * 1.6) * 7;
      el.classList.add("on"); el.style.rotate = (-y).toFixed(3) + " " + x.toFixed(3) + " 0 " + g.toFixed(2) + "deg";
    });
    el.addEventListener("pointerleave", function () { el.classList.remove("on"); el.style.rotate = ""; });
  });

  /* ---------- Cubo de cristal y gelatina (WebGL, sin librerías) ---------- */
  var escena = $("#stage"); if (!escena) return;
  var cv = document.createElement("canvas"); cv.id = "cubo"; cv.setAttribute("aria-hidden", "true");
  var gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false }); if (!gl) return;
  var FS = [
    "precision highp float;",
    "uniform vec2 r;uniform mat3 R;uniform vec3 j;uniform float t;",
    "vec3 def(vec3 p){p.x-=j.y*p.y;p.y-=j.z*p.x;p.y/=j.x;p.xz*=sqrt(j.x);return p;}",
    "float caja(vec3 p,float b,float c){vec3 q=abs(p)-(b-c);return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-c;}",
    "float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}",
    "float fuera(vec3 p){vec3 q=def(p);float d=caja(R*q,.82,.34);",
    " d=smin(d,length(q-vec3(1.24*cos(t*.7),.75+.35*sin(t*.9),.55*sin(t*.7)))-.19,.3);",
    " d=smin(d,length(q-vec3(-1.12*cos(t*.55+.6),-.8+.4*sin(t*.63),.6*sin(t*.5)))-.15,.28);return d*.86;}",
    "float dentro(vec3 p){return caja(R*def(p),.36,.12)*.86;}",
    "vec3 nf(vec3 p){vec2 e=vec2(1,-1)*.002;return normalize(e.xyy*fuera(p+e.xyy)+e.yyx*fuera(p+e.yyx)+e.yxy*fuera(p+e.yxy)+e.xxx*fuera(p+e.xxx));}",
    "vec3 nd(vec3 p){vec2 e=vec2(1,-1)*.002;return normalize(e.xyy*dentro(p+e.xyy)+e.yyx*dentro(p+e.yyx)+e.yxy*dentro(p+e.yxy)+e.xxx*dentro(p+e.xxx));}",
    "float luz(vec3 d,vec3 l,vec2 s){vec3 u=normalize(cross(vec3(0,1,0),l)),v=cross(l,u);float k=dot(d,l);if(k<=0.)return 0.;vec2 q=abs(vec2(dot(d,u),dot(d,v))/k)-s;return 1.-smoothstep(0.,.09,max(q.x,q.y));}",
    "vec3 amb(vec3 d){vec3 c=mix(vec3(.50,.56,1.),vec3(.88,1.,.95),smoothstep(-.8,.5,d.y));",
    " c=mix(c,vec3(.44,.89,.93),smoothstep(0.,1.,-d.x)*.55);",
    " return c+luz(d,normalize(vec3(-.55,.75,.6)),vec2(.42,.3))*1.1+luz(d,normalize(vec3(.95,.15,.35)),vec2(.12,.7))*.8;}",
    "void main(){vec2 u=(gl_FragCoord.xy*2.-r)/r.y;vec3 o=vec3(0,0,5.2),d=normalize(vec3(u*.365,-1.));",
    " float b=dot(o,d),c2=dot(o,o)-3.9;if(b*b-c2<0.){gl_FragColor=vec4(0);return;}",
    " float s=max(0.,-b-sqrt(b*b-c2)),h=1.,m=9.;bool ok=false;",
    " for(int i=0;i<64;i++){h=fuera(o+d*s);m=min(m,h);if(h<.0015){ok=true;break;}s+=h;if(s>7.4)break;}",
    " float px=2.6*1.9/r.y;float al=ok?1.:1.-smoothstep(0.,px,m);if(al<=0.){gl_FragColor=vec4(0);return;}",
    " vec3 p=o+d*s,n=nf(p);float nv=max(dot(n,-d),0.),F=.05+.95*pow(1.-nv,4.);",
    " vec3 q=refract(d,n,.76);float L=.04;bool nuc=false;",
    " for(int i=0;i<34;i++){vec3 a=p+q*L;float k=dentro(a),e=-fuera(a);if(k<.003){nuc=true;break;}if(e<.002&&L>.08)break;L+=max(min(k,max(e,.02)),.012);}",
    " vec3 a=p+q*L,col;",
    " if(nuc){vec3 k=nd(a);float df=.5+.5*dot(k,normalize(vec3(-.4,.8,.6)));col=mix(vec3(.10,.13,.62),vec3(.30,.44,1.),df)+.35*pow(max(dot(reflect(q,k),normalize(vec3(-.5,.75,.6))),0.),18.);}",
    " else{vec3 k=nf(a),z=refract(q,-k,1.3);if(dot(z,z)<.1)z=reflect(q,-k);col=amb(z);}",
    " col*=exp(-L*vec3(.36,.15,.0));col+=vec3(.06,.09,.16)*(1.-exp(-L));",
    " col=mix(col,amb(reflect(d,n)),F);col+=luz(reflect(d,n),normalize(vec3(-.55,.75,.6)),vec2(.42,.3))*.55;",
    " gl_FragColor=vec4(min(col,1.)*al,al);}"
  ].join("\n");
  function sh(tipo, src) { var x = gl.createShader(tipo); gl.shaderSource(x, src); gl.compileShader(x); return x; }
  var pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr); escena.prepend(cv);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ["r", "R", "j", "t"].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });

  /* resortes: aplastar, ladear en x y en y */
  var res = [{ x: 0, v: 0, k: 150, c: 5.5 }, { x: 0, v: 0, k: 95, c: 4.6 }, { x: 0, v: 0, k: 110, c: 5 }];
  var giro = .6, vg = .32, cab = .5, mx = 0, my = 0, calidad = 1, visto = true, id = 0, ult = 0, lentos = 0, cuenta = 0, antes = scrollY, T = 0;
  function medir() {
    var n = Math.round(cv.clientWidth * Math.min(devicePixelRatio || 1, 1.6) * calidad);
    n = Math.max(240, Math.min(640, n)); if (cv.width !== n) { cv.width = cv.height = n; gl.viewport(0, 0, n, n); }
  }
  function pintar() {
    var a = giro + mx * .5, b = cab + my * .4, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    gl.uniformMatrix3fv(U.R, false, [ca, sa * sb, -sa * cb, 0, cb, sb, sa, -ca * sb, ca * cb]);
    gl.uniform2f(U.r, cv.width, cv.height); gl.uniform1f(U.t, T);
    gl.uniform3f(U.j, 1 + Math.max(-.3, Math.min(.3, res[0].x)), Math.max(-.35, Math.min(.35, res[1].x)), Math.max(-.25, Math.min(.25, res[2].x)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function andar(ms) {
    id = visto && !document.hidden ? requestAnimationFrame(andar) : 0;
    var real = ms - ult, dt = Math.min(.034, real / 1000); ult = ms;
    /* si el celular no alcanza, baja la resolución del cubo */
    if (real < 400) { lentos += real; if (++cuenta === 40) { if (lentos / 40 > 24 && calidad > .5) { calidad *= .78; medir(); } lentos = cuenta = 0; } }
    T += dt; vg += (.32 - vg) * dt * 1.4; giro += vg * dt;
    res.forEach(function (s) { s.v += (-s.k * s.x - s.c * s.v) * dt; s.x += s.v * dt; });
    pintar();
  }
  function arrancar() { if (quieto) return pintar(); if (!id && visto && !document.hidden) { ult = performance.now(); id = requestAnimationFrame(andar); } }
  function golpe(f, x) { res[0].v -= 3.6 * f; res[1].v += 2.6 * f * x; res[2].v += 1.6 * f * x; vg += 2.4 * x * f; }
  if (!quieto) {
    addEventListener("scroll", function () { var d = scrollY - antes; antes = scrollY; if (visto) { res[0].v += Math.max(-1, Math.min(1, d * .012)); vg += d * .004; } }, { passive: true });
    if (raton) addEventListener("pointermove", function (e) {
      mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5;
    }, { passive: true });
    var toque = null;
    escena.addEventListener("pointerdown", function (e) { toque = e.clientX; var r = escena.getBoundingClientRect(); golpe(1, (e.clientX - r.left) / r.width - .5 > 0 ? 1 : -1); });
    addEventListener("pointermove", function (e) { if (toque === null) return; var d = e.clientX - toque; toque = e.clientX; vg += d * .03; res[1].v += d * .03; }, { passive: true });
    ["pointerup", "pointercancel"].forEach(function (n) { addEventListener(n, function () { toque = null; }); });
    $("#chips").addEventListener("click", function () { golpe(1.1, 1); });
    setTimeout(function () { golpe(1.3, 1); }, 500);
  }
  new IntersectionObserver(function (es) { visto = es[0].isIntersecting; arrancar(); }).observe(escena);
  document.addEventListener("visibilitychange", arrancar);
  new ResizeObserver(function () { medir(); if (quieto) pintar(); }).observe(cv);
  medir(); arrancar();
})();
