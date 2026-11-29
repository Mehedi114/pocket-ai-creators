import fs from 'node:fs';
import vm from 'node:vm';
const context={window:{}};vm.runInNewContext(fs.readFileSync('assets/tool-catalog.js','utf8'),context);
const tools=context.window.POCKET_TOOL_CATALOG.filter(t=>!t.isAI);
const groups=[
 ['photo','◈','Photo & Print','ছবি এডিট ও প্রিন্ট',['Photo'],'#69c7ff'],
 ['study','▤','Study & Notes','পড়াশোনা ও নোট',['Student'],'#9faaff'],
 ['files','▧','PDF & Files','ফাইলের কাজ',['Files'],'#66d9e8'],
 ['finance','%','Finance & Calculators','হিসাব ও ক্যালকুলেটর',['Finance'],'#80b6ff'],
 ['daily','⌘','Everyday Tools','প্রতিদিনের প্রয়োজন',['Everyday','Writing'],'#77ccf5'],
 ['creative','✦','Creator & Marketing','কনটেন্ট ও মার্কেটিং',['Creators','Marketing'],'#aaa2ff'],
 ['developer','{ }','Developer Tools','কোড ও ডেটা',['Developer'],'#71cedb'],
 ['audio','♫','Audio Learning','শুনে শিখি',[],'#90baff']
];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const study=[['Study Planner','planner'],['Flashcards & Revision','cards'],['Pomodoro Focus Timer','focus'],['Notes Organizer','notes'],['Presentation Outline','outline'],['Calendar Export','planner']].map(([name,id])=>({name,href:'/study-tools.html#'+id}));
const boxes=groups.map(([id,icon,title,bn,cats,color],i)=>{let links=tools.filter(t=>cats.includes(t.category));if(id==='photo')links.push({name:'Photo KB Resizer',href:'/photo-resizer.html'});if(id==='study')links=[...links,{name:'CV / Resume Builder',href:'/cv-builder.html'},...study];if(id==='audio')links=[{name:'শুনে শিখি · Audio Library',href:'/listen.html'}];return `<article class="category-box" style="--neon:${color};--delay:-${i*1.2}s" aria-labelledby="category-${id}"><button class="category-open" type="button" aria-haspopup="dialog" aria-labelledby="category-${id}" data-category-open="${id}"><span class="category-box-top"><span class="category-symbol" aria-hidden="true">${esc(icon)}</span><span class="category-total">${links.length} ${id==='audio'?'library':'tools'}</span></span><span class="category-title" id="category-${id}">${esc(title)}</span><span class="category-subtitle">${bn}</span><span class="category-open-hint">Open tools ↗</span></button><ul hidden>${links.map(t=>`<li><a href="${esc(t.href)}"><span>${esc(t.name)}</span><span aria-hidden="true">↗</span></a></li>`).join('')}</ul></article>`;}).join('');
const block=`<!-- category-boxes:start --><section class="wrap category-directory" id="tool-categories" aria-labelledby="category-heading"><div class="category-heading"><div><span class="eyebrow">CHOOSE YOUR TASK</span><h2 id="category-heading">সব কাজ, নিজের জায়গায়।</h2><p>Category থেকে tool খুলুন—খোঁজাখুঁজি ছাড়াই।</p></div><a href="#helper-services">নাম দিয়ে খুঁজুন ↓</a></div><section class="tool-shelf" id="tool-shelf" aria-label="Your tools"><div class="shelf-top"><h3>Your shortcuts</h3><button type="button" id="shelf-clear">Clear history &amp; favorites</button></div><div class="shelf-columns"><div><h4>★ Favorites</h4><div id="shelf-favorites"></div></div><div><h4>↺ Recently used</h4><div id="shelf-recent"></div></div></div><p id="shelf-status" role="status"></p></section><div class="category-box-grid">${boxes}</div><dialog id="category-dialog" aria-labelledby="category-dialog-title"><div class="category-dialog-top"><h2 id="category-dialog-title"></h2><button type="button" id="category-close" class="dialog-close" aria-label="Close category">×</button></div><p>যে tool দরকার, সেটি বেছে নিন।</p><ul id="category-dialog-links"></ul></dialog><noscript><p>Category খুলতে JavaScript চালু করুন, অথবা <a href="/everyday-tools.html">সব tools দেখুন</a> ও <a href="/study-tools.html">Study Desk খুলুন</a>।</p></noscript><p class="category-note">Local tools ও audio library সামনে রাখা হয়েছে। AI generation বর্তমানে বন্ধ।</p></section><!-- category-boxes:end -->`;
let html=fs.readFileSync('index.html','utf8');
if(html.includes('<!-- category-boxes:start -->'))html=html.replace(/<!-- category-boxes:start -->[\s\S]*?<!-- category-boxes:end -->/,block);
else html=html.replace('<section class="wrap helper-services"',block+'\n<section class="wrap helper-services"');
fs.writeFileSync('index.html',html);
console.log('Built 8 category boxes with direct links to every practical tool, study desk and audio library.');
