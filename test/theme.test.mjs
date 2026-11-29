import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const pages=fs.readdirSync('public',{recursive:true}).filter(name=>name.endsWith('.html')&&name!=='adsterra-banner.html');
for(const name of pages){
 const html=fs.readFileSync('public/'+name,'utf8').replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g,tag=>{
  const href=tag.match(/href="([^"]+)"/)?.[1];if(!href)return tag;
  const path='public'+new URL(href,'https://x').pathname;
  return fs.existsSync(path)?'<style>'+fs.readFileSync(path,'utf8')+'</style>':tag;
 });
 const dom=new JSDOM(html),d=dom.window.document;
 if(name==='cv-builder.html')assert.equal(dom.window.getComputedStyle(d.querySelector('#cv-paper')).backgroundColor,'rgb(255, 255, 255)');
 if(name==='assignment-cover.html'){
  assert.equal(dom.window.getComputedStyle(d.querySelector('.cover-paper')).backgroundColor,'rgb(255, 255, 255)');
  assert.equal(dom.window.getComputedStyle(d.querySelector('#cover-canvas')).backgroundColor,'rgb(255, 255, 255)');
 }
 const seen=new Set();
 for(const el of d.body.querySelectorAll('*')){if(['SCRIPT','STYLE','OPTION','CANVAS','IMG','SVG','PATH'].includes(el.tagName))continue;const css=dom.window.getComputedStyle(el);const rgb=css.backgroundColor.match(/^rgb\((\d+), (\d+), (\d+)\)$/);if(rgb&&Math.min(...rgb.slice(1).map(Number))>170&&!css.backgroundImage.includes('gradient')){const id=el.id?'#'+el.id:'.'+el.className;if(!seen.has(id)){seen.add(id);assert.ok((name==='everyday-tools.html'&&id==='#qr-preview')||(name==='assignment-cover.html'&&id==='.cover-paper')||(name==='cv-builder.html'&&id==='#cv-paper'),'Unexpected light UI surface: '+name+' '+id);}}}
 dom.window.close();
}

console.log('✓ Theme surface audit: all exported pages; only QR, assignment paper and CV paper retain white backgrounds');
