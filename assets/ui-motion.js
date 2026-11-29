/* Tactile desktop feedback. Never delay a click, navigation or form submission. */
(() => {
 const desktop=window.matchMedia?.('(hover: hover) and (pointer: fine)');
 const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const active=new Map();
 const targetFor=event=>event.target?.closest?.('button,.button,.helper-card,.tool-card,.helper-shortcuts > a');
 function pop(event){
  if(!desktop?.matches||reduced?.matches)return;
  if(event.type==='pointerdown'&&(event.button!==0||event.pointerType==='touch'))return;
  // Mouse feedback starts on press; keyboard activation starts on click.
  if(event.type==='click'&&event.detail!==0)return;
  const el=targetFor(event);
  if(!el||el.disabled||el.getAttribute('aria-disabled')==='true'||!el.animate)return;
  active.get(el)?.cancel();
  const animation=el.animate([
   {scale:'1',offset:0},
   {scale:'.965',offset:.22},
   {scale:'1.025',offset:.62},
   {scale:'1',offset:1}
  ],{duration:300,easing:'cubic-bezier(.22,.8,.35,1)'});
  active.set(el,animation);
  const clean=()=>{if(active.get(el)===animation)active.delete(el);};
  animation.onfinish=clean;animation.oncancel=clean;
 }
 document.addEventListener('pointerdown',pop,{passive:true});
 document.addEventListener('click',pop);
 const clear=()=>{for(const animation of active.values())animation.cancel();active.clear();};
 reduced?.addEventListener?.('change',clear);
 window.addEventListener('pagehide',clear);
})();

/* Suspend decorative work offscreen/when hidden. No scroll handler or layout polling. */
(() => {
 const root=document.documentElement;
 const visibility=()=>root.classList.toggle('motion-suspended',document.hidden);
 document.addEventListener('visibilitychange',visibility);visibility();
 const targets=document.querySelectorAll('.category-box,.tool-orbit');
 if(!targets.length||!('IntersectionObserver' in window))return;
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.classList.toggle('motion-outside',!entry.isIntersecting);
 },{rootMargin:'80px 0px',threshold:0});
 for(const target of targets){target.classList.add('motion-outside');observer.observe(target);}
})();
