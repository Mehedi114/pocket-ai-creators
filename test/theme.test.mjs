import {JSDOM} from 'jsdom';
import assert from 'node:assert/strict';
import fs from 'node:fs';
for(const name of ['index.html','everyday-tools.html','creator-tools.html','listen.html','admin.html','assignment-cover.html','photo-desk.html','remove-background.html','face-retouch.html','blog.html']){
 const dom=new JSDOM(fs.readFileSync('public/'+name,'utf8'));
 const d=dom.window.document;
 for(const link of d.querySelectorAll('link[rel=stylesheet]')){let path='public'+new URL(link.href,'https://x').pathname;if(fs.existsSync(path)){const style=d.createElement('style');style.textContent=fs.readFileSync(path,'utf8');link.replaceWith(style);}}
 const seen=new Set();
 for(const el of d.body.querySelectorAll('*')){if(['SCRIPT','STYLE','OPTION','CANVAS','IMG','SVG','PATH'].includes(el.tagName))continue;const css=dom.window.getComputedStyle(el);const rgb=css.backgroundColor.match(/^rgb\((\d+), (\d+), (\d+)\)$/);if(rgb&&Math.min(...rgb.slice(1).map(Number))>170&&!css.backgroundImage.includes('gradient')){const id=el.id?'#'+el.id:'.'+el.className;if(!seen.has(id)){seen.add(id);assert.ok((name==='everyday-tools.html'&&id==='#qr-preview')||(name==='assignment-cover.html'&&id==='.cover-paper'),'Unexpected light UI surface: '+name+' '+id);}}}
 dom.window.close();
}

console.log('✓ Theme surface audit: 10 main pages; only QR and assignment paper retain white backgrounds');
