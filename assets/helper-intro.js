/* Progressive enhancement: no overlay exists if this script/CSS is unavailable.
 * Native modal dialog isolates background focus. No global site/consent changes.
 */
(() => {
 'use strict';
 const key='ph-intro-services-v2';
 if(!document.body.classList.contains('helper-home')||location.hash||new URLSearchParams(location.search).has('tool'))return;
 const motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 if(motion?.matches||typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
 if(getComputedStyle(document.documentElement).getPropertyValue('--ph-intro-ready').trim()!=='1')return;
 // Prefer skipping to showing the intro repeatedly when local storage is blocked.
 try{if(localStorage.getItem(key))return;localStorage.setItem(key,'1');}catch{return;}
 if(document.querySelector('dialog[open]'))return;
 const previousFocus=document.activeElement,previousOverflow=document.documentElement.style.overflow;
 const dialog=document.createElement('dialog');dialog.id='ph-intro';dialog.setAttribute('aria-label','Welcome to Pocket Helper');
 let autoTimer,exitTimer,safetyTimer,finished=false,closing=false;
 function cleanup(){
  if(finished)return;finished=true;
  clearTimeout(autoTimer);clearTimeout(exitTimer);clearTimeout(safetyTimer);
  motion?.removeEventListener?.('change',onMotion);window.removeEventListener('pagehide',cleanup);
  if(dialog.open)dialog.close();dialog.remove();document.documentElement.style.overflow=previousOverflow;
  if(previousFocus&&previousFocus!==document.body&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});
  else document.querySelector('.header .logo')?.focus({preventScroll:true});
 }
 function finish(immediate=false){if(finished||closing)return;closing=true;if(immediate){cleanup();return;}dialog.classList.add('ph-out');exitTimer=setTimeout(cleanup,350);}
 function onMotion(event){if(event.matches)cleanup();}
 // Safety cleanup is scheduled before any modal or scroll lock is activated.
 safetyTimer=setTimeout(cleanup,6500);
 try{
  const tr=text=>window.PHLanguage?.t(text)||text;
  dialog.innerHTML=`<div class="ph-service-stage"><span class="ph-intro-eyebrow">POCKET HELPER · YOUR EVERYDAY OFFICE</span><h1 class="ph-intro-welcome">Welcome</h1><p class="ph-intro-subtitle"></p><div class="ph-service-grid"></div><p class="ph-intro-footnote"></p></div><button class="ph-skip" type="button" autofocus></button>`;
  dialog.querySelector('.ph-intro-subtitle').textContent=tr('A little help for your everyday work.');
  dialog.querySelector('.ph-intro-footnote').textContent=tr('Opening your workspace…');
  dialog.querySelector('.ph-skip').textContent=tr('Skip intro →');
  const services=[['◈','Photo & Print'],['▤','Study & Notes'],['▧','PDF & Files'],['%','Finance & Calculators'],['✦','Creator & Marketing'],['♫','Audio Learning']];
  services.forEach(([icon,label],i)=>{
   const item=document.createElement('div');item.className='ph-service-tile';item.style.setProperty('--i',i);
   const mark=document.createElement('span');mark.className='ph-service-icon';mark.setAttribute('aria-hidden','true');mark.textContent=icon;
   const name=document.createElement('span');name.textContent=tr(label);item.append(mark,name);dialog.querySelector('.ph-service-grid').append(item);
  });
  dialog.querySelector('button').addEventListener('click',()=>finish(true));
  dialog.addEventListener('cancel',event=>{event.preventDefault();finish(true);});
  dialog.addEventListener('close',cleanup);
  document.body.append(dialog);dialog.showModal();document.documentElement.style.overflow='hidden';
  dialog.querySelector('button').focus({preventScroll:true});
  motion?.addEventListener?.('change',onMotion);window.addEventListener('pagehide',cleanup);
  autoTimer=setTimeout(()=>finish(),5200);
 }catch{cleanup();}
})();
