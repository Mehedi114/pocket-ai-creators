import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};vm.runInNewContext(fs.readFileSync('assets/tool-catalog.js','utf8'),context);
const tools=context.window.POCKET_TOOL_CATALOG.filter(t=>!t.isAI);
const groups=[
 ['photo','◈','Photo & Print','ছবি এডিট ও প্রিন্ট',['Photo'],'#69c7ff'],
 ['study','▤','Study & Notes','পড়াশোনা ও নোট',['Student'],'#b79bff'],
 ['files','▧','PDF & Files','ফাইলের কাজ',['Files'],'#6de4d1'],
 ['finance','%','Finance & Calculators','হিসাব ও ক্যালকুলেটর',['Finance'],'#ffcc80'],
 ['daily','⌘','Everyday Tools','প্রতিদিনের প্রয়োজন',['Everyday','Writing'],'#8bc7ff'],
 ['creative','✦','Creator & Marketing','কনটেন্ট ও মার্কেটিং',['Creators','Marketing'],'#ffa5d6'],
 ['developer','{ }','Developer Tools','কোড ও ডেটা',['Developer'],'#8ce4ae'],
 ['audio','♫','Audio Learning','শুনে শিখি',[],'#b2acff']
];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const study=[['Study Planner','planner'],['Flashcards & Revision','cards'],['Pomodoro Focus Timer','focus'],['Notes Organizer','notes'],['Presentation Outline','outline'],['Calendar Export','planner']].map(([name,id])=>({name,href:'/study-tools.html#'+id}));
const boxes=groups.map(([id,icon,title,bn,cats,color],i)=>{let links=tools.filter(t=>cats.includes(t.category));if(id==='study')links=[...links,...study];if(id==='audio')links=[{name:'শুনে শিখি · Audio Library',href:'/listen.html'}];return `<article class="category-box" style="--neon:${color};--delay:-${i*1.2}s" aria-labelledby="category-${id}"><div class="category-box-top"><span class="category-symbol" aria-hidden="true">${esc(icon)}</span><span class="category-total">${links.length} ${id==='audio'?'library':'tools'}</span></div><h3 id="category-${id}">${esc(title)}</h3><p>${bn}</p><ul>${links.map(t=>`<li><a href="${esc(t.href)}"><span>${esc(t.name)}</span><span aria-hidden="true">↗</span></a></li>`).join('')}</ul></article>`;}).join('');
const block=`<!-- category-boxes:start --><section class="wrap category-directory" id="tool-categories" aria-labelledby="category-heading"><div class="category-heading"><div><span class="eyebrow">CHOOSE YOUR TASK</span><h2 id="category-heading">সব কাজ, নিজের জায়গায়।</h2><p>Category থেকে tool খুলুন—খোঁজাখুঁজি ছাড়াই।</p></div><a href="#helper-services">নাম দিয়ে খুঁজুন ↓</a></div><div class="category-box-grid">${boxes}</div><p class="category-note">Local tools ও audio library সামনে রাখা হয়েছে। AI generation বর্তমানে বন্ধ।</p></section><!-- category-boxes:end -->`;
let html=fs.readFileSync('index.html','utf8');
if(html.includes('<!-- category-boxes:start -->'))html=html.replace(/<!-- category-boxes:start -->[\s\S]*?<!-- category-boxes:end -->/,block);
else html=html.replace('<section class="wrap helper-services"',block+'\n<section class="wrap helper-services"');
fs.writeFileSync('index.html',html);
console.log('Built 8 category boxes with direct links to every practical tool, study desk and audio library.');
