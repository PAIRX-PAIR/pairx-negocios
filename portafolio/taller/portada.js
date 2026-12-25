/* Portada: configurador por pasos (diseño Autoforge de MotionSites) */
(function(){
  var d=document, s=d.querySelector('.cfg'); if(!s) return;
  var pin=s.querySelector('.cfg-pin'), world=s.querySelector('.cfg-world'), inside=s.querySelector('.cfg-inside'),
      txt=s.querySelector('.cfg-txt'), colors=s.querySelector('.cfg-colors'), boxes=s.querySelectorAll('.cfg-box'),
      paints=s.querySelectorAll('.cfg-paint'), tops=s.querySelectorAll('.cfg-top img'), shots=inside.querySelectorAll('img'),
      tabs=s.querySelectorAll('.cfg-tabs button'), pill=s.querySelector('.cfg-tabs i'), next=s.querySelector('.cfg-next'),
      title=s.querySelector('.cfg-title'), head=d.getElementById('head');
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var step=0, paint=0, W=0, H=0, g={};
  var TITLES=['','Frenos y suspensión','Por dentro','Tu precio'];

  function layout(){
    s.style.setProperty('--htop',head.offsetHeight+'px');
    W=pin.clientWidth; H=pin.clientHeight;
    var mob=W<=640, tab=W<=900;
    var carW=Math.min(W*(mob?.96:tab?.82:.56), H*(tab?.3:.36)*3296/961), k=carW/3296;
    var txtEnd=txt.offsetTop+txt.offsetHeight;
    /* el carro va debajo del titular y deja sitio a los colores */
    var top0=txtEnd+8, bottom0=H-104;
    var cy=Math.max(top0+480*k, Math.min((top0+bottom0)/2, bottom0-500*k));
    var cy1=tab?H*.42:H*.54;
    if(step) cy=cy1;
    var left=W/2-1878*k, top=cy-1104*k;
    [].forEach.call(boxes,function(b){b.style.cssText='left:'+left+'px;top:'+top+'px;width:'+3840*k+'px;height:'+2160*k+'px';});
    colors.style.top=Math.min(H-84, top+1601*k+14)+'px';
    var hx=left+2920*k, oy=top+1601*k, target=W*(tab?.5:.34), ox=(2.23*hx-target)/1.23;
    g={hubX:target, hubY:oy+(top+1333*k-oy)*2.23, r:220*k*2.23, ox:ox, oy:oy};
    camera();
  }
  function camera(){
    var z=step===1||step===2?(step===1?2.23:2.72):1;
    world.style.transform='translate('+g.ox+'px,'+g.oy+'px) scale('+z+') translate('+(-g.ox)+'px,'+(-g.oy)+'px)';
    var r=step===2?Math.hypot(W,H)*1.1:0;
    inside.style.clipPath='circle('+r+'px at '+g.hubX+'px '+g.hubY+'px)';
  }
  function setStep(n){
    if(n===step) return;
    step=n; s.dataset.step=n;
    pill.style.transform='translateX('+n*100+'%)';
    [].forEach.call(tabs,function(t,i){ i===n?t.setAttribute('aria-current','step'):t.removeAttribute('aria-current'); });
    next.textContent=n===3?'Ver detalle →':'Siguiente →';
    title.textContent=TITLES[n];
    title.hidden=!n||n===3;
    layout();
    if(n===1&&!reduce) [].forEach.call(s.querySelectorAll('.cfg-slot .rin'),function(el){
      el.animate([{transform:'rotate(152deg)'},{transform:'rotate(0deg)'}],{duration:3200,delay:900,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'});
    });
  }
  function setPaint(i){
    if(i===paint) return;
    [].forEach.call(paints,function(p,j){ p.classList.toggle('old',j===paint); p.classList.toggle('on',j===i); });
    var p=paints[i];
    if(!reduce&&p.animate){
      var c=boxes[0], x=W/2, y=parseFloat(c.style.top)+parseFloat(c.style.height)*.51;
      p.animate([{clipPath:'circle(12px at '+x+'px '+y+'px)'},{clipPath:'circle('+Math.hypot(W,H)+'px at '+x+'px '+y+'px)'}],{duration:560,easing:'cubic-bezier(.5,0,.3,1)'});
    }
    paint=i;
    [].forEach.call(colors.children,function(b,j){ b.setAttribute('aria-pressed',j===i); });
    [].forEach.call(tops,function(t,j){ t.classList.toggle('on',j===i); });
  }
  function go(n){
    var top=s.getBoundingClientRect().top+pageYOffset-head.offsetHeight, travel=s.offsetHeight-pin.offsetHeight;
    scrollTo({top:top+travel*(n+.5)/4, behavior:reduce?'auto':'smooth'});
  }
  function onScroll(){
    var travel=s.offsetHeight-pin.offsetHeight, p=(head.offsetHeight-s.getBoundingClientRect().top)/travel;
    setStep(Math.max(0,Math.min(3,Math.floor(p*4))));
  }
  [].forEach.call(colors.children,function(b,i){ b.addEventListener('click',function(){ setPaint(i); }); });
  [].forEach.call(tabs,function(t,i){ t.addEventListener('click',function(){ go(i); }); });
  next.addEventListener('click',function(){ if(step<3) go(step+1); else d.getElementById('cotizador').scrollIntoView(); });

  /* las tarjetas marcan los mismos servicios del cotizador */
  var form=d.getElementById('svcForm'), cards=s.querySelectorAll('[data-svc]');
  function check(n){ return form.querySelector('input[data-name="'+n+'"]'); }
  function sync(){
    [].forEach.call(cards,function(b){ b.setAttribute('aria-pressed',check(b.dataset.svc).checked); });
    s.querySelector('.cfg-total').textContent=d.getElementById('total').textContent;
    var ul=s.querySelector('.cfg-res ul'), sel=d.getElementById('selList');
    ul.innerHTML=sel.hidden?'<li>Aún no has marcado servicios.</li>':sel.innerHTML;
    s.querySelector('.cfg-res .sum b').textContent=d.getElementById('total').textContent;
    var a=s.querySelector('.cfg-res .btn'), w=d.getElementById('waBtn'); a.href=w.href;
  }
  [].forEach.call(cards,function(b){
    b.addEventListener('click',function(){
      var c=check(b.dataset.svc); c.checked=!c.checked; c.dispatchEvent(new Event('change',{bubbles:true}));
      if(b.dataset.shot) [].forEach.call(shots,function(im,j){ im.classList.toggle('on',j===+b.dataset.shot); });
    });
  });
  form.addEventListener('change',sync);
  d.getElementById('placa').addEventListener('input',sync);
  d.getElementById('clearBtn').addEventListener('click',sync);
  sync();

  addEventListener('scroll',onScroll,{passive:true});
  addEventListener('resize',function(){ layout(); onScroll(); });
  if(d.fonts) d.fonts.ready.then(layout);
  layout(); onScroll();
})();

/* precarga el interior para que no se vea negro al llegar */
addEventListener("load", function () { ["cabina1","cabina2"].forEach(function (n) { new Image().src = "img/" + n + (innerWidth <= 760 ? "-m" : "") + ".webp?v=1"; }); });
