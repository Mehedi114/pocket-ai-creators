/* Load the explainer only when due or explicitly requested. */
(() => {
 const key='ph-explainer-next-v1';let pending;
 const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const due=()=>{try{const next=Number(localStorage.getItem(key)||0);return !Number.isFinite(next)||Date.now()>=next;}catch{return false;}};
 function load(manual=false){
  if(!manual&&(reduced()||!due()||document.hidden||location.hash||new URLSearchParams(location.search).has('tool')||document.querySelector('dialog[open]')))return;
  if(!pending)pending=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/assets/tools-explainer.js?v=4-lazy';s.onload=resolve;s.onerror=()=>{s.remove();pending=null;reject(Error('Tour unavailable'));};document.head.append(s);});
  pending.then(()=>{if(manual)window.PHToolsTour?.(true);}).catch(()=>{const button=document.querySelector('[data-watch-tour]');if(button){button.textContent='Tour unavailable · tap to retry';button.disabled=false;}});
 }
 const replay=document.createElement('button');replay.type='button';replay.className='button outline tour-replay';replay.dataset.watchTour='';replay.textContent='Watch tools tour';document.querySelector('footer')?.prepend(replay);
 document.querySelectorAll('[data-watch-tour]').forEach(b=>b.addEventListener('click',()=>load(true)));
 window.addEventListener('ph-brand-intro-done',()=>load(),{once:true});
 window.addEventListener('load',()=>{setTimeout(()=>load(),1500);},{once:true});
})();
