/* Compra rápida: elegir, ver el precio y pedir por WhatsApp */
(function () {
  var caja = document.getElementById("buyForm");
  if (!caja) return;
  var $ = function (s) { return document.querySelector(s); };
  var CONFIG = window.PAIRX_CONFIG, planes = CONFIG.plans, tipo = "web", ejemplo = "";
  var APP = { negocio: { n: "app para un negocio", p: 1200000 }, franquicia: { n: "app para franquicia o varios negocios", p: 3000000 } };
  var MES_APP = 59000;
  var plata = function (n) { return "$" + n.toLocaleString("es-CO"); };
  $("#buyPlans").innerHTML = Object.keys(planes).map(function (id) {
    var p = planes[id];
    return '<label><input type="radio" name="plan" value="' + id + '"' + (id === "local" ? " checked" : "") + "><b>" + p.name + "</b><span>" + plata(p.price) + " · " + plata(p.mant) + "/mes</span></label>";
  }).join("");
  function pintar() {
    var unico, mes, lineas, nombre = $("#buyNombre").value.trim(), sigo = $("#buySigo").checked, promo = CONFIG.promo, normal, notas = [];
    if (tipo === "web") {
      var p = planes[caja.elements.plan.value];
      normal = p.price; mes = p.mant;
      unico = CONFIG.menos(p.price, promo.web);
      lineas = ["Hola PairX, quiero una página web.", "Plan: " + p.name];
      if (promo.web) { lineas.push("Promo 2 primeros clientes: " + promo.web + "% menos."); notas.push(promo.web + "% para los 2 primeros clientes"); }
    } else {
      var a = APP[caja.elements.app.value];
      var hace = [].filter.call(caja.querySelectorAll("[name=hace]"), function (c) { return c.checked; }).map(function (c) { return c.value; });
      var combo = $("#buyCombo").checked;
      normal = a.p + (combo ? planes.local.price : 0);
      unico = a.p + (combo ? Math.round(planes.local.price / 2) : 0);
      mes = MES_APP + (combo ? planes.local.mant : 0);
      lineas = ["Hola PairX, quiero una " + a.n + "."];
      if (hace.length) lineas.push("Que haga: " + hace.join(", "));
      if (combo) { lineas.push("Con página web Local al 50%."); notas.push("50% en la página Local por llevar app"); }
    }
    if (sigo) {
      unico = CONFIG.menos(unico, promo.sigue);
      lineas.push("Los sigo en redes: " + promo.sigue + "% más de descuento en el pago único.");
      notas.push(promo.sigue + "% por seguirnos");
    }
    var nota = $("#buyPromo");
    nota.hidden = !notas.length;
    nota.textContent = "Precio normal: " + plata(normal) + ". Ya incluye: " + notas.join(" y ") + ". La mensualidad no tiene descuento.";
    if (ejemplo && tipo === "web") lineas.push("La quiero parecida a: " + ejemplo);
    if (nombre) lineas.push("Mi negocio: " + nombre);
    lineas.push("Vi: desde " + plata(unico) + " de pago único y " + plata(mes) + " al mes.");
    $("#buyUnico").textContent = plata(unico);
    $("#buyMes").textContent = plata(mes);
    $("#buySend").href = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(lineas.join("\n"));
  }
  addEventListener("pairx:quiero", function (e) {
    ejemplo = e.detail;
    var r = $("#buyRef"); r.textContent = "La quieres como: " + ejemplo; r.hidden = false;
    elegir("web");
  });
  document.querySelectorAll("[data-ir]").forEach(function (a) { a.addEventListener("click", function () { elegir(a.dataset.ir); }); });
  function elegir(t) {
    tipo = t;
    document.querySelectorAll(".buy [data-tipo]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tipo === t)); });
    document.querySelectorAll(".buy fieldset[data-para]").forEach(function (e) { e.hidden = e.dataset.para !== t; });
    pintar();
  }
  document.querySelectorAll(".buy [data-tipo]").forEach(function (b) { b.addEventListener("click", function () { elegir(b.dataset.tipo); }); });
  document.querySelectorAll("[data-comprar]").forEach(function (a) { a.addEventListener("click", function () { elegir(a.dataset.comprar); }); });
  caja.addEventListener("input", pintar);
  caja.addEventListener("submit", function (e) { e.preventDefault(); $("#buySend").click(); });
  pintar();
})();
