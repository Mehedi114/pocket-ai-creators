(() => {
const $=s=>document.querySelector(s);let url=null,epoch=0;
function clear(){epoch++;$('#resize-result').hidden=true;if(url)URL.revokeObjectURL(url);url=null;$('#resize-download').removeAttribute('href');}
$('#resize-file').onchange=()=>{clear();$('#resize-status').textContent='ছবি বেছে নেওয়া হয়েছে। Resize চাপুন।';};
$('#resize-form').onsubmit=async e=>{e.preventDefault();clear();const token=epoch,file=$('#resize-file').files[0],button=$('#resize-run');if(!file)return;
const target=Number($('#target-kb').value)*1024,mw=Number($('#max-width').value),mh=Number($('#max-height').value);
if(!Number.isFinite(target)||target<10240||target>10240000||![mw,mh].every(n=>Number.isInteger(n)&&n>=32&&n<=3000))return;
if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024){$('#resize-status').textContent='JPG, PNG বা WebP দিন—সর্বোচ্চ 15 MB।';return;}
button.disabled=true;$('#resize-status').textContent='Processing locally…';let bitmap;
try{bitmap=await createImageBitmap(file);if(bitmap.width*bitmap.height>24000000)throw Error('Photo খুব বড়। সর্বোচ্চ 24 megapixels ব্যবহার করুন।');
const scale=Math.min(1,mw/bitmap.width,mh/bitmap.height);let w=Math.max(1,Math.round(bitmap.width*scale)),h=Math.max(1,Math.round(bitmap.height*scale)),best,actualW,actualH;
const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
for(let pass=0;pass<7;pass++){
 if(token!==epoch)return;canvas.width=w;canvas.height=h;ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(bitmap,0,0,w,h);
 let lo=.15,hi=.94,fit=null;for(let i=0;i<7;i++){const q=(lo+hi)/2,blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',q));if(!blob)throw Error('JPEG export failed.');if(token!==epoch)return;best=blob;actualW=w;actualH=h;if(blob.size<=target){fit=blob;lo=q;}else hi=q;}
 if(fit){best=fit;break;}w=Math.max(1,Math.floor(w*.8));h=Math.max(1,Math.floor(h*.8));
}
if(token!==epoch)return;url=URL.createObjectURL(best);$('#resize-preview').src=url;$('#resize-download').href=url;$('#resize-result').hidden=false;$('#resize-status').textContent=`${(file.size/1024).toFixed(1)} KB → ${(best.size/1024).toFixed(1)} KB · ${actualW} × ${actualH} px · ${best.size<=target?'Target-এর মধ্যে ✓':'Target পাওয়া যায়নি—আরও ছোট dimensions চেষ্টা করুন।'}`;
}catch(error){if(token===epoch)$('#resize-status').textContent=error.message||'ছবিটি পড়া যায়নি। অন্য ছবি দিন।';}finally{bitmap?.close();button.disabled=false;}
};
})();
