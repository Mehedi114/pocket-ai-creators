import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const pages=fs.readdirSync('public',{recursive:true}).filter(name=>name.endsWith('.html')&&name!=='adsterra-banner.html');
for(const name of pages){
 const dom=new JSDOM(fs.readFileSync('public/'+name,'utf8'));
 const d=dom.window.document;
 for(const link of d.querySelectorAll('link[rel=stylesheet]')){let path='public'+new URL(link.href,'https://x').pathname;if(fs.existsSync(path)){const style=d.createElement('style');style.textContent=fs.readFileSync(path,'utf8');link.replaceWith(style);}}
 if(name==='assignment-cover.html'){
  assert.equal(dom.window.getComputedStyle(d.querySelector('.cover-paper')).backgroundColor,'rgb(255, 255, 255)');
  assert.equal(dom.window.getComputedStyle(d.querySelector('#cover-canvas')).backgroundColor,'rgb(255, 255, 255)');
 }
 const seen=new Set();
 for(const el of d.body.querySelectorAll('*')){if(['SCRIPT','STYLE','OPTION','CANVAS','IMG','SVG','PATH'].includes(el.tagName))continue;const css=dom.window.getComputedStyle(el);const rgb=css.backgroundColor.match(/^rgb\((\d+), (\d+), (\d+)\)$/);if(rgb&&Math.min(...rgb.slice(1).map(Number))>170&&!css.backgroundImage.includes('gradient')){const id=el.id?'#'+el.id:'.'+el.className;if(!seen.has(id)){seen.add(id);assert.ok((name==='everyday-tools.html'&&id==='#qr-preview')||(name==='assignment-cover.html'&&id==='.cover-paper'),'Unexpected light UI surface: '+name+' '+id);}}}
 dom.window.close();
}

console.log('✓ Theme surface audit: all exported pages; only QR and assignment paper retain white backgrounds');
