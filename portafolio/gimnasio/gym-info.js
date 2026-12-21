(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const FULL = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
  /* [hora, clase, coach, cupos, ocupados] */
  const S = [
    [['6:00 a. m.', 'Funcional', 'Coach Laura', 14, 9], ['12:30 p. m.', 'Fuerza guiada', 'Coach Mateo', 10, 6], ['7:00 p. m.', 'Spinning', 'Coach Andrea', 18, 14]],
    [['6:00 a. m.', 'Spinning', 'Coach Andrea', 18, 11], ['6:30 p. m.', 'Movilidad', 'Coach Laura', 14, 5], ['8:00 p. m.', 'Boxeo fit', 'Coach Mateo', 12, 10]],
    [['6:00 a. m.', 'Funcional', 'Coach Laura', 14, 12], ['12:30 p. m.', 'Fuerza guiada', 'Coach Mateo', 10, 4], ['7:00 p. m.', 'Spinning', 'Coach Andrea', 18, 17]],
    [['6:00 a. m.', 'Boxeo fit', 'Coach Mateo', 12, 7], ['6:30 p. m.', 'Movilidad', 'Coach Laura', 14, 8], ['7:30 p. m.', 'Fuerza guiada', 'Coach Mateo', 10, 9]],
    [['6:00 a. m.', 'Funcional', 'Coach Laura', 14, 10], ['12:30 p. m.', 'Spinning', 'Coach Andrea', 18, 7], ['7:00 p. m.', 'Spinning', 'Coach Andrea', 18, 15]],
    [['9:00 a. m.', 'Movilidad', 'Coach Laura', 14, 6], ['10:30 a. m.', 'Funcional', 'Coach Laura', 14, 13]],
    [['9:00 a. m.', 'Spinning', 'Coach Andrea', 18, 8], ['11:00 a. m.', 'Movilidad', 'Coach Laura', 14, 3]]
  ];
  const mine = new Set();
  let day = Math.min(6, (new Date().getDay() + 6) % 7);
  const cop = n => '$' + Math.round(n).toLocaleString('es-CO');
  const daysEl = $('#days'), slotsEl = $('#slots');
  daysEl.innerHTML = DAYS.map((d, i) => `<button type="button" role="tab" data-d="${i}" aria-selected="${i === day}">${d}</button>`).join('');
  const key = (d, i) => d + '-' + i;
  function slots() {
    slotsEl.innerHTML = S[day].map((c, i) => {
      const on = mine.has(key(day, i)), left = c[3] - c[4] - (on ? 1 : 0);
      return `<li style="animation-delay:${i * 60}ms"><span class="hr">${c[0]}</span><div><h3>${c[1]}</h3><small>${c[2]} · <span class="left ${left <= 3 ? 'low' : ''}">${left > 0 ? left + ' cupos' : 'Sin cupos'}</span></small></div><button type="button" data-i="${i}" aria-pressed="${on}" ${left <= 0 && !on ? 'disabled' : ''}>${on ? 'Reservado ✓' : 'Reservar'}</button></li>`;
    }).join('');
  }
  function summary() {
    const items = [...mine].map(k => k.split('-').map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    $('#sumEmpty').hidden = items.length > 0;
    $('#sumList').innerHTML = items.map(([d, i]) => `<li><span>${DAYS[d]} · ${S[d][i][0]} · ${S[d][i][1]}</span><button type="button" data-k="${key(d, i)}" aria-label="Quitar">Quitar</button></li>`).join('');
    const plan = $('#plans [aria-pressed=true]'), dias = +$('#dias').value;
    const price = +plan.dataset.p;
    $('#diasN').textContent = dias; $('#planN').textContent = plan.dataset.n; $('#planP').textContent = Math.round(price).toLocaleString('es-CO');
    $('#perVisit').textContent = cop(price / (dias * 4.3));
    const lines = items.map(([d, i]) => `- ${FULL[d]} ${S[d][i][0]}: ${S[d][i][1]}`).join('\n');
    const msg = `Hola Hierro 24, quiero mi semana gratis.` + (items.length ? `\nMe interesan estas clases:\n${lines}` : '') + `\nPlan que miro: ${plan.dataset.n}, ${dias} días por semana.`;
    $('#sumWa').href = 'https://wa.me/573106995632?text=' + encodeURIComponent(msg);
  }
  daysEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; day = +b.dataset.d; [...daysEl.children].forEach(x => x.setAttribute('aria-selected', x === b)); slots(); });
  slotsEl.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const k = key(day, +b.dataset.i); mine.has(k) ? mine.delete(k) : mine.add(k); slots(); summary(); });
  $('#sumList').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; mine.delete(b.dataset.k); slots(); summary(); });
  $('#plans').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; [...$('#plans').children].forEach(x => x.setAttribute('aria-pressed', x === b)); summary(); });
  $('#dias').addEventListener('input', summary);
  slots(); summary();
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 });
  document.querySelectorAll('.after .rv').forEach(el => io.observe(el));
})();
