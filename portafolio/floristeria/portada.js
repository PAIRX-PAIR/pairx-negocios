/* Portada: ramos por diapositiva y fila final (diseño Loopwell de MotionSites) */
(function(){
  var s=document.querySelector('.lw'); if(!s) return;
  var pin=s.querySelector('.lw-pin'), b=s.querySelector('.lw-b'), word=s.querySelector('.lw-word'), num=s.querySelector('.lw-ctl span'),
      capa=s.querySelector('.lw-capa'), fin=s.querySelector('.lw-fin'), pets=s.querySelectorAll('.lw-pet');
  var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
  // nombre, archivo, fondo, texto claro, celdas del pétalo
  var R=[['Rosas','rose','#a63c51',1,0],['Tulipanes','tulip','#f7d3d2',0,4],['Margaritas','daisy','#f3e6cf',0,6],
         ['Lavanda','lavender','#7568a2',1,8],['Girasoles','sunflower','#f0d9a0',0,10],['Campanillas','bluebell','#c5cfea',0,11]];
  var i=0, t=0;
  function petalos(c){ pets.forEach(function(p,k){ var n=c+(c<10?k%2:0); p.style.backgroundPosition=(n%4)*100/3+'% '+Math.floor(n/4)*50+'%'; }); }
  function ir(k){
    i=(k+R.length)%R.length; var r=R[i];
    pin.classList.add('cambia'); pin.style.backgroundColor=r[2]; pin.classList.toggle('clara',!r[3]);
    setTimeout(function(){ b.src='img/'+r[1]+'.webp'; b.alt='Ramo de '+r[0].toLowerCase(); word.textContent=r[0]; num.textContent=r[0]; petalos(r[4]); b.decode().catch(function(){}).then(function(){pin.classList.remove('cambia');}); },quieto?0:320);
  }
  function auto(){ clearInterval(t); if(!quieto) t=setInterval(function(){ if(scrollY<innerHeight*.3 && !document.hidden) ir(i+1); },3200); }
  s.querySelectorAll('.lw-ctl button').forEach(function(x){ x.addEventListener('click',function(){ ir(i+Number(x.dataset.d)); auto(); }); });
  function mover(){
    if(quieto) return;
    var r=s.getBoundingClientRect(), p=Math.max(0,Math.min(1,-r.top/Math.max(1,r.height-innerHeight)));
    var q=Math.max(0,Math.min(1,p/.7)); q=q*q*(3-2*q);
    fin.style.translate='0 '+(1-q)*100+'%'; capa.style.translate='0 '+(-q*30)+'%';
    fin.inert=q<.5;
  }
  addEventListener('scroll',mover,{passive:true}); mover(); petalos(0); auto();
  R.forEach(function(r){ new Image().src='img/'+r[1]+'.webp'; });
})();
