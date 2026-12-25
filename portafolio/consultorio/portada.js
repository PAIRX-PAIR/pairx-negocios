/* Portada en mosaico: varias tarjetas muestran ventanas de una misma foto (diseño Dentique de MotionSites) */
(function(){
  var s=document.querySelector('.dq-s'); if(!s) return;
  var cards=s.querySelectorAll('.dq-c'), img=new Image(); img.src='img/d1.webp';
  function pintar(){
    var movil=innerWidth<=760, H=s.clientHeight, W=s.clientWidth, k=Math.max(H/img.naturalHeight,W/img.naturalWidth);
    var ancho=img.naturalWidth*k, alto=img.naturalHeight*k;
    cards.forEach(function(c){
      c.style.backgroundImage='url(img/d1.webp)';
      if(movil && c.classList.contains('dq-main')) return;
      c.style.backgroundSize=ancho+'px '+alto+'px';
      c.style.backgroundPosition=-(c.offsetLeft-s.offsetLeft+(ancho-W)*(movil?.7:.8))+'px '+-(c.offsetTop-s.offsetTop+(alto-H)*.1)+'px';
    });
  }
  img.onload=function(){ pintar(); new ResizeObserver(pintar).observe(s); };
})();
