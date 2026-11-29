/* Local-only convenience data. Store registered tool paths, never arbitrary URLs. */
(() => {
const root=document.querySelector('#tool-shelf');if(!root)return;
const catalog=new Map([...document.querySelectorAll('.category-box li a')].map(a=>[a.getAttribute('href'),a.querySelector('span').textContent]));
const key='ph-tool-shelf-v1';let state={favorites:[],recent:[]};
try{const saved=JSON.parse(localStorage.getItem(key)||'null');if(saved)for(const type of ['favorites','recent'])if(Array.isArray(saved[type]))state[type]=[...new Set(saved[type].filter(x=>catalog.has(x)))].slice(0,type==='recent'?6:50);}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state));}catch{document.querySelector('#shelf-status').textContent='Storage blocked—এই tab পর্যন্ত থাকবে।';}}
function star(href){const b=document.createElement('button');b.type='button';b.className='tool-star';const selected=state.favorites.includes(href);b.textContent=selected?'★':'☆';b.setAttribute('aria-label',(selected?'Remove favorite: ':'Add favorite: ')+catalog.get(href));b.setAttribute('aria-pressed',String(selected));b.onclick=()=>{state.favorites=selected?state.favorites.filter(x=>x!==href):[...state.favorites,href];save();render();decorate();};return b;}
function render(){for(const type of ['favorites','recent']){const list=document.querySelector('#shelf-'+type);list.replaceChildren();for(const href of state[type]){const row=document.createElement('div'),a=document.createElement('a');row.className='shelf-item';a.href=href;a.textContent=catalog.get(href);row.append(a,star(href));list.append(row);}if(!state[type].length){const p=document.createElement('p');p.textContent=type==='favorites'?'Category খুলে ☆ চাপুন—প্রিয় tools এখানে থাকবে।':'Tool খুললে এখানে দেখা যাবে।';list.append(p);}}}
function decorate(){document.querySelectorAll('#category-dialog-links li').forEach(li=>{li.querySelector('.tool-star')?.remove();const a=li.querySelector('a');if(catalog.has(a?.getAttribute('href')))li.append(star(a.getAttribute('href')));});}
const dialogLinks=document.querySelector('#category-dialog-links');if(dialogLinks){const observer=new MutationObserver(records=>{if(records.some(r=>r.target===dialogLinks))decorate();});observer.observe(dialogLinks,{childList:true});}
document.addEventListener('click',e=>{const link=e.target.closest('a');const href=link?.getAttribute('href');if(!catalog.has(href))return;state.recent=[href,...state.recent.filter(x=>x!==href)].slice(0,6);save();render();});
document.querySelector('#shelf-clear').onclick=()=>{if(!confirm('Favorites ও recently used মুছবেন?'))return;state={favorites:[],recent:[]};save();render();decorate();};render();
})();
