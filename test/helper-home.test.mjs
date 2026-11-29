import {JSDOM} from 'jsdom';
import {readFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const dom=new JSDOM(readFileSync('index.html','utf8'),{url:'https://pocket-helper.vercel.app',runScripts:'outside-only'});
const w=dom.window,d=w.document;
// First-response HTML must contain tools even before any scripts execute.
assert.equal(d.querySelectorAll('#tool-orbit-track > .tool-orbit-group:first-child a').length,27);

for(const file of ['language-data','language','tool-catalog','helper-home'])w.eval(readFileSync('assets/'+file+'.js','utf8'));
d.dispatchEvent(new w.Event('DOMContentLoaded'));

assert.equal(d.querySelectorAll('.helper-card').length,12);
const ribbon=d.querySelector('#tool-orbit-track');
assert.equal(ribbon.children.length,2);
assert.equal(ribbon.querySelectorAll('a[href*="?tool="]').length,0);
assert.equal(ribbon.children[0].querySelectorAll('a').length,27);
assert.ok(ribbon.children[1].hasAttribute('inert'));
assert.equal(ribbon.children[1].getAttribute('aria-hidden'),'true');
for(const link of ribbon.children[1].querySelectorAll('a'))assert.equal(link.tabIndex,-1);
assert.equal(d.querySelector('#tool-orbit-pause'),null);
const ribbonCSS=readFileSync('assets/helper-home.css','utf8');assert.match(ribbonCSS,/@keyframes tool-orbit-right/);assert.match(ribbonCSS,/prefers-reduced-motion:reduce/);

for(const link of d.querySelectorAll('.helper-card')){
 const url=new URL(link.href);assert.ok(existsSync(url.pathname.slice(1)));
}
d.querySelector('[data-category="files"]').click();assert.equal(d.querySelectorAll('.helper-card').length,4);
d.querySelector('[data-category="all"]').click();
const search=d.querySelector('#helper-search');search.value='কিস্তি';search.dispatchEvent(new w.Event('input'));assert.equal(d.querySelectorAll('.helper-card').length,1);
const lang=d.querySelector('#helper-language');lang.value='bn';lang.dispatchEvent(new w.Event('change'));
assert.equal(d.querySelector('.helper-card h3').textContent,'Loan-এর হিসাব');assert.equal(w.localStorage.getItem('pocket_helper_language'),'bn');assert.equal(d.documentElement.lang,'bn');
search.value='no-such-helper';search.dispatchEvent(new w.Event('input'));assert.equal(d.querySelector('#helper-empty').hidden,false);
lang.value='en';lang.dispatchEvent(new w.Event('change'));assert.equal(d.querySelector('h1').textContent,'Welcome to your virtual working office');
assert.ok(d.querySelector('meta[name="google-site-verification"]'));assert.ok(d.title.includes('Pocket Helper'));
assert.equal(d.querySelector('#creator-name').textContent,'Md Mahedul Islam Mehedi');
assert.ok(d.querySelector('footer a[href="#creator"]'));
assert.ok(existsSync(d.querySelector('#creator img').getAttribute('src').slice(1)));
assert.match(d.querySelector('#creator').textContent,/2025–2026/);
lang.value='bn';lang.dispatchEvent(new w.Event('change'));
assert.match(d.querySelector('#creator').textContent,/ব্যবস্থাপনা বিভাগ/);
assert.ok(d.querySelector('#creator a[href="mailto:mdmahedulislammehedi@gmail.com"]'));
const whatsapp=d.querySelector('#creator a[href="https://wa.me/8801932211123"]');assert.ok(whatsapp);assert.equal(whatsapp.target,'_blank');assert.ok(whatsapp.rel.includes('noopener'));
w.PHLanguage.disconnect();w.close();console.log('✓ Helper home: links, search in Bengali, category filters, language switch and persistence');

// Category links are usable before JS and cover the entire practical catalog.
{
 const page=new JSDOM(readFileSync('index.html','utf8'),{runScripts:'outside-only'}),doc=page.window.document;
 page.window.eval(readFileSync('assets/tool-catalog.js','utf8'));
 assert.equal(doc.querySelectorAll('.category-box').length,8);
 const links=[...doc.querySelectorAll('.category-box a')].map(a=>a.getAttribute('href'));
 for(const tool of page.window.POCKET_TOOL_CATALOG.filter(t=>!t.isAI))assert.ok(links.includes(tool.href),'Category missing '+tool.name);
 for(const id of ['planner','cards','focus','notes','outline'])assert.ok(links.includes('/study-tools.html#'+id));
 assert.ok(links.includes('/listen.html'));
 assert.ok(doc.querySelector('#tool-categories').compareDocumentPosition(doc.querySelector('#helper-services'))&4);
 for(const href of links){const [path,hash]=href.split('#');assert.ok(existsSync(path.slice(1)));if(hash&&path==='/study-tools.html'){const target=new JSDOM(readFileSync(path.slice(1),'utf8'));assert.ok(target.window.document.getElementById(hash));target.window.close();}}
 assert.match(readFileSync('assets/helper-home.css','utf8'),/@keyframes category-glow/);
 page.window.close();console.log('✓ Category directory: all practical tools, study links and audio visible without JavaScript');
}

{
 const page=new JSDOM('<div class="category-box"></div><div class="tool-orbit"></div>',{runScripts:'outside-only'}),win=page.window;
 let callback;const observed=[];
 win.IntersectionObserver=class{constructor(fn){callback=fn;}observe(el){observed.push(el);}};
 win.eval(readFileSync('assets/ui-motion.js','utf8'));
 assert.equal(observed.length,2);assert.ok(observed.every(el=>el.classList.contains('motion-outside')));
 callback(observed.map(target=>({target,isIntersecting:true})));assert.ok(observed.every(el=>!el.classList.contains('motion-outside')));
 callback([{target:observed[0],isIntersecting:false}]);assert.ok(observed[0].classList.contains('motion-outside'));
 Object.defineProperty(win.document,'hidden',{configurable:true,value:true});win.document.dispatchEvent(new win.Event('visibilitychange'));assert.ok(win.document.documentElement.classList.contains('motion-suspended'));
 Object.defineProperty(win.document,'hidden',{configurable:true,value:false});win.document.dispatchEvent(new win.Event('visibilitychange'));assert.ok(!win.document.documentElement.classList.contains('motion-suspended'));
 page.window.close();console.log('✓ Mobile motion: offscreen animation suspension, visibility resume and no scroll polling');
}
{
 const page=new JSDOM(readFileSync('index.html','utf8'),{runScripts:'outside-only'}),win=page.window,doc=win.document;
 win.HTMLDialogElement.prototype.showModal=function(){this.open=true;};win.HTMLDialogElement.prototype.close=function(){this.open=false;};
 for(const file of ['tool-catalog','helper-home'])win.eval(readFileSync('assets/'+file+'.js','utf8'));
 assert.equal(doc.querySelectorAll('.category-box>ul[hidden]').length,8);
 doc.querySelector('[data-category-open="study"]').click();assert.equal(doc.querySelector('#category-dialog').open,true);assert.equal(doc.querySelectorAll('#category-dialog-links a').length,8);
 doc.querySelector('#category-close').click();assert.equal(doc.querySelector('#category-dialog').open,false);
 doc.querySelector('[data-category-open="photo"]').click();assert.equal(doc.querySelectorAll('#category-dialog-links a').length,4);
 page.window.close();console.log('✓ Compact categories: hidden lists, correct dialog links, close and category switching');
}
