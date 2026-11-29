/* Adapted from the owner's 30-second motion storyboard. No remote fonts/video. */
(() => {
'use strict';
if(!document.body.classList.contains('helper-home'))return;
const key='ph-explainer-next-v1',motion=window.matchMedia?.('(prefers-reduced-motion: reduce)');
const scenes=[
 ['POCKET HELPER','A little help. A lighter day.',[['✦','pocket helper.','Your everyday working office']],3,'brand'],
 ['ONE LITTLE HOME','Useful tools. Less searching.',[['◈','Photo & Print','Edit, resize and prepare'],['▤','Study & Work','Organize your next task'],['⌘','Everyday essentials','Find tools by category']],2.6,'hub'],
 ['PHOTO & PRINT','From selfie to print-ready.',[['◈','Remove Background','Plain-backdrop colour changes'],['✦','Face Retouch','Soften. Lighten. Blend.'],['▧','Passport Photo & Print','A4 or 4×6 print sheets']],4.4,'photo'],
 ['STUDENT & WRITING','Submit with confidence.',[['▤','Assignment Cover Maker','A clean A4 cover'],['Aa','Word Counter & Text Tools','Count, clean, reading time'],['✓','Study Desk & CV','Plan, revise and prepare']],3,'study'],
 ['PDF & FILES','Files, sorted.',[['⊕','Merge PDFs','Combine in your order'],['⇄','WebP & AVIF Converter','Quality and size controls'],['▦','Link to QR Code','Download PNG or SVG']],4,'files'],
 ['CALCULATORS','Small numbers. Big relief.',[['৳','Loan Calculator','Estimate monthly repayments'],['%','Percentage Calculator','Change, compare, find'],['⇄','Unit Converter','Miles to km. Sorted.'],['⌘','Password Generator','Locally generated passwords']],4,'numbers'],
 ['OPTIONAL AI · CURRENTLY OFF','Creative ideas. For later.',[['▷','YouTube Titles','AI generation unavailable'],['✎','Blog Writer','AI generation unavailable'],['↗','Ad Copy','AI generation unavailable'],['▤','Script Generator','AI generation unavailable'],['▧','Facebook Caption','AI generation unavailable'],['▦','Content Calendar','AI generation unavailable']],5,'ai'],
 ['AUDIO LEARNING','Listen. Learn. Keep going.',[['♫','Audio Library','Learn from published episodes']],2,'audio'],
 ['MADE IN BANGLADESH','For everyone.',[['✦','Pocket Helper','pockethelper.phapps.workers.dev']],2,'outro']
];
let active=null,opening=false;
const tr=text=>window.PHLanguage?.t(text)||text;
function due(){try{const next=Number(localStorage.getItem(key)||0);return !Number.isFinite(next)||Date.now()>=next;}catch{return false;}}
function remember(){try{const next=new Date();next.setMonth(next.getMonth()+6);localStorage.setItem(key,String(next.getTime()));}catch{}}
function open(manual=false){
 if(active||opening||typeof HTMLDialogElement==='undefined'||!HTMLDialogElement.prototype.showModal)return;
 if(!manual&&(motion?.matches||!due()||document.hidden||location.hash||new URLSearchParams(location.search).has('tool')))return;
 if(document.querySelector('dialog[open]'))return;
 opening=true;const dialog=document.createElement('dialog');dialog.id='ph-explainer';dialog.setAttribute('aria-label',tr('Pocket Helper tools tour'));
 dialog.innerHTML='<div class="tour-top"><span class="tour-brand">pocket helper.</span><span class="tour-position"></span></div><div class="tour-scene"></div><div class="tour-controls"><button type="button" class="tour-pause">Pause</button><button type="button" class="tour-next">Next →</button><button type="button" class="tour-skip" autofocus>Skip intro →</button></div><div class="tour-track" aria-hidden="true"><span></span></div>';
 const prior=document.activeElement,overflow=document.documentElement.style.overflow;
 let index=-1,elapsed=0,last=performance.now(),frame=0,paused=!!motion?.matches,closed=false;
 const total=scenes.reduce((sum,s)=>sum+s[3],0),sceneHost=dialog.querySelector('.tour-scene');
 function node(tag,text,cls){const el=document.createElement(tag);el.textContent=tr(text);if(cls)el.className=cls;return el;}
 function render(i){index=i;const [eyebrow,title,items,,kind]=scenes[i];sceneHost.replaceChildren();sceneHost.className='tour-scene tour-'+kind;sceneHost.append(node('p',eyebrow,'tour-eyebrow'),node('h2',title,'tour-heading'));
 const row=node('div','','tour-cards');items.forEach(([icon,name,desc],k)=>{const card=node('article','','tour-card');card.style.setProperty('--i',k);const visual=node('div','','tour-visual'),mark=node('span',icon,'tour-icon');mark.setAttribute('aria-hidden','true');visual.append(mark);
 if(kind==='audio'){const wave=node('div','','tour-wave');wave.setAttribute('aria-hidden','true');for(let n=0;n<15;n++){const bar=node('i','','');bar.style.setProperty('--i',n);wave.append(bar);}visual.append(wave);}
 else if(kind==='photo'){const demo=node('div','','tour-portrait');demo.setAttribute('aria-hidden','true');visual.append(demo);}
 else if(['files','study'].includes(kind)){const lines=node('div','','tour-lines');lines.setAttribute('aria-hidden','true');for(let n=0;n<3;n++)lines.append(node('i','',''));visual.append(lines);}
 card.append(visual,node('h3',name,''),node('p',desc,''));row.append(card);});sceneHost.append(row);
 if(kind==='photo')sceneHost.append(node('p','Illustrations only. Results depend on your photo.','tour-note'));
 dialog.querySelector('.tour-position').textContent=(i+1)+' / '+scenes.length;sceneHost.scrollTop=0;
 }
 function close(){if(closed)return;closed=true;cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',close);motion?.removeEventListener?.('change',motionChange);if(dialog.open)dialog.close();dialog.remove();document.documentElement.style.overflow=overflow;active=null;opening=false;if(prior?.isConnected)prior.focus({preventScroll:true});window.dispatchEvent(new Event('ph-tour-closed'));}
 function updatePause(){dialog.classList.toggle('tour-paused',paused||document.hidden);dialog.querySelector('.tour-pause').textContent=tr(paused?'Play':'Pause');}
 function tick(now){if(closed)return;if(!paused&&!document.hidden)elapsed+=(now-last)/1000;last=now;if(elapsed>=total){close();return;}let end=0;const next=scenes.findIndex(s=>{end+=s[3];return elapsed<end;});if(next!==index)render(next);dialog.querySelector('.tour-track span').style.transform='scaleX('+Math.min(elapsed/total,1)+')';if(!paused&&!document.hidden)frame=requestAnimationFrame(tick);}
 function visibility(){cancelAnimationFrame(frame);last=performance.now();updatePause();if(!document.hidden&&!paused)frame=requestAnimationFrame(tick);}
 function motionChange(e){if(e.matches){paused=true;visibility();}}
 dialog.querySelector('.tour-pause').onclick=()=>{paused=!paused;visibility();};
 dialog.querySelector('.tour-next').onclick=()=>{elapsed=scenes.slice(0,index+1).reduce((sum,s)=>sum+s[3],0);cancelAnimationFrame(frame);last=performance.now();tick(last);};
 dialog.querySelector('.tour-skip').onclick=close;
 dialog.addEventListener('cancel',e=>{e.preventDefault();close();});dialog.addEventListener('close',close);
 try{document.body.append(dialog);render(0);dialog.showModal();active=dialog;opening=false;remember();document.documentElement.style.overflow='hidden';dialog.querySelector('.tour-skip').focus({preventScroll:true});document.addEventListener('visibilitychange',visibility);window.addEventListener('pagehide',close);motion?.addEventListener?.('change',motionChange);updatePause();last=performance.now();if(!paused)frame=requestAnimationFrame(tick);}catch{close();}
}
const replay=document.createElement('button');replay.type='button';replay.className='button outline tour-replay';replay.textContent=tr('Watch tools tour');replay.onclick=()=>open(true);document.querySelector('footer')?.prepend(replay);
document.querySelectorAll('[data-watch-tour]').forEach(button=>button.addEventListener('click',()=>open(true)));
window.addEventListener('ph-brand-intro-done',()=>open(),{once:true});
// If today's brand animation was already seen, the tour may still be due.
setTimeout(()=>{if(!document.querySelector('#ph-intro'))open();},100);
})();
