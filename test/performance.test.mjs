import {JSDOM} from 'jsdom';import fs from 'node:fs';import assert from 'node:assert/strict';
// A new acceptance schedules work, but withdrawal cancels it before any request.
{
const dom=new JSDOM(fs.readFileSync('index.html','utf8'),{url:'https://example.org',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window,d=w.document;w.HTMLDialogElement.prototype.close=function(){this.open=false;};const timers=new Map();let id=0,calls=0;w.setTimeout=(fn,ms)=>{timers.set(++id,{fn,ms});return id;};w.clearTimeout=id=>timers.delete(id);w.fetch=async()=>{calls++;return {ok:true,text:async()=>fs.readFileSync('adsterra-banner.html','utf8')};};w.eval(fs.readFileSync('site-config.js','utf8'));delete w.POCKET_SITE.adPolicy;w.eval(fs.readFileSync('privacy-controls.js','utf8'));d.querySelector('#privacy-accept').click();assert.equal(calls,0);assert.ok([...timers.values()].some(t=>t.ms===6000));d.querySelector('#privacy-reject').click();assert.equal(timers.size,0);assert.equal(calls,0);d.querySelector('#privacy-accept').click();const [n,t]=[...timers].find(([,t])=>t.ms===6000);timers.delete(n);t.fn();await new Promise(r=>setTimeout(r,0));assert.equal(calls,1);w.close();
}
{
const dom=new JSDOM('<body><button data-watch-tour></button><footer></footer></body>',{url:'https://example.org',runScripts:'outside-only',pretendToBeVisual:true}),w=dom.window,d=w.document;w.matchMedia=()=>({matches:false});w.localStorage.setItem('ph-explainer-next-v1',String(Date.now()+10000000));w.setTimeout=fn=>{fn();return 1;};w.eval(fs.readFileSync('assets/tour-loader.js','utf8'));w.dispatchEvent(new w.Event('load'));assert.equal(d.querySelector('script'),null);d.querySelector('[data-watch-tour]').click();assert.equal(d.querySelectorAll('script').length,1);d.querySelector('[data-watch-tour]').click();assert.equal(d.querySelectorAll('script').length,1);w.close();
}
const doc=new JSDOM(fs.readFileSync('index.html','utf8')).window.document;
assert.equal(doc.querySelector('script[src*="/tools-explainer.js"]'),null);assert.ok(doc.querySelector('script[src*="/tour-loader.js"]'));
for(const img of doc.querySelectorAll('.service-card img')){assert.equal(img.loading||img.getAttribute('loading'),'lazy');assert.ok(img.hasAttribute('srcset'));}
assert.match(fs.readFileSync('cloudflare/worker.js','utf8'),/max-age=31536000, immutable/);
console.log('✓ Performance: delayed consent-only ads, withdrawal cancellation, demand-loaded tour and responsive service photos');
