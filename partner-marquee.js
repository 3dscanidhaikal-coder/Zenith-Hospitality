(() => {
 const viewport=document.querySelector('.partner-marquee');if(!viewport)return;
 const track=viewport.querySelector('.partner-marquee-track');
 const group=track.querySelector('.partner-marquee-group');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const hover=matchMedia('(hover: hover)');
 let width=0,drag=null,visible=true,suppressClick=false,lastTime=0,pauseUntil=0,frame,drift=0;
 viewport.classList.add('is-interactive');
 // Native horizontal scrolling lets mobile browsers own touch gestures and momentum.
 viewport.setAttribute('data-lenis-prevent','');
 function setup(){width=group.getBoundingClientRect().width;}
 function tick(time){
  const elapsed=lastTime?Math.min(time-lastTime,50):0;lastTime=time;
  if(width&&visible&&!document.hidden&&!reduce.matches&&!drag&&time>pauseUntil&&!(hover.matches&&viewport.matches(':hover'))&&!viewport.querySelector(':focus-visible')){
   drift+=width/65000*elapsed; const step=Math.floor(drift); drift-=step; viewport.scrollLeft+=step;
   if(viewport.scrollLeft>=width)viewport.scrollLeft-=width;
  }
  frame=requestAnimationFrame(tick);
 }
 viewport.addEventListener('pointerdown',event=>{
  if((event.pointerType==='mouse'&&event.button!==0)||drag)return;
  drag={id:event.pointerId,type:event.pointerType,x:event.clientX,scroll:viewport.scrollLeft,moved:false};
 });
 viewport.addEventListener('pointermove',event=>{
  if(!drag||drag.id!==event.pointerId)return;
  const dx=event.clientX-drag.x;
  if(Math.abs(dx)>6){drag.moved=true;viewport.closest('.partner-marquee-section')?.classList.add('has-explored-partners');}
  // Touch stays native: no pointer capture or preventDefault to cancel a swipe.
  if(drag.type!=='mouse'||!drag.moved)return;
  if(!viewport.hasPointerCapture(event.pointerId))viewport.setPointerCapture(event.pointerId);
  viewport.classList.add('is-dragging');viewport.scrollLeft=drag.scroll-dx;
 });
 function finish(event){
  if(!drag||event.pointerId!==drag.id)return;
  suppressClick=drag.moved;const id=drag.id;drag=null;
  viewport.classList.remove('is-dragging');
  if(viewport.hasPointerCapture(id))viewport.releasePointerCapture(id);
  pauseUntil=performance.now()+1200;
  setTimeout(()=>{suppressClick=false;},400);
 }
 viewport.addEventListener('pointerup',finish);
 viewport.addEventListener('pointercancel',finish);
 viewport.addEventListener('lostpointercapture',finish);
 viewport.addEventListener('touchstart',()=>{pauseUntil=Infinity;},{passive:true});
 viewport.addEventListener('touchend',()=>{pauseUntil=performance.now()+1600;},{passive:true});
 viewport.addEventListener('touchcancel',()=>{pauseUntil=performance.now()+1600;},{passive:true});
 viewport.addEventListener('click',event=>{if(suppressClick){event.preventDefault();event.stopImmediatePropagation();}},true);
 viewport.addEventListener('dragstart',event=>event.preventDefault());
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;}).observe(viewport);
 new ResizeObserver(setup).observe(group);
 window.addEventListener('pagehide',()=>cancelAnimationFrame(frame));
 window.addEventListener('pageshow',event=>{if(event.persisted){lastTime=0;frame=requestAnimationFrame(tick);}});
 setup();frame=requestAnimationFrame(tick);
})();
