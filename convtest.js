const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function gShrink(src,revoke){return new Promise((ok,bad)=>{const im=new Image();im.onload=()=>{const z=Math.min(1,360/im.naturalWidth,360/im.naturalHeight),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.naturalWidth*z));cv.height=Math.max(1,Math.round(im.naturalHeight*z));const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);if(revoke)URL.revokeObjectURL(src);let q=0.8,d=cv.toDataURL('image/jpeg',q);while(d.length>110000&&q>0.35){q-=0.1;d=cv.toDataURL('image/jpeg',q)}ok(d)};im.onerror=()=>{if(revoke)URL.revokeObjectURL(src);bad(new Error('decode'))};im.src=src})}
const convQ={};let convP=null;
function conv(){if(convP)return convP;convP=new Promise((ok,bad)=>{const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.cssText='position:absolute;width:1px;height:1px;border:0;left:-9999px';f.src='conv.html?v=test2';
 const t=setTimeout(()=>{convP=null;f.remove();bad(new Error('timeout'))},30000);
 addEventListener('message',ev=>{if(ev.source!==f.contentWindow)return;const d=ev.data||{};if(d.ready){clearTimeout(t);ok(f);return}const q=convQ[d.id];if(!q)return;delete convQ[d.id];if(d.ok&&typeof d.url==='string'&&/^data:image\/jpeg;base64,/.test(d.url))q[0](d.url);else q[1](new Error('conv '+(d.err||'')))});
 document.body.append(f)});return convP}
async function gPhoto(file){const nm=(file.name||'').toLowerCase(),ty=(file.type||'').toLowerCase(),isPdf=ty==='application/pdf'||/\.pdf$/.test(nm);
 if(!isPdf){try{return await gShrink(URL.createObjectURL(file),true)}catch(_){}}
 if(file.size>30e6)throw new Error('big');
 const f=await conv(),buf=await file.arrayBuffer(),id=uid();
 const url=await new Promise((ok,bad)=>{convQ[id]=[ok,bad];setTimeout(()=>{if(convQ[id]){delete convQ[id];bad(new Error('timeout'))}},90000);f.contentWindow.postMessage({id,kind:isPdf?'pdf':'heic',buf},'*',[buf])});
 return gShrink(url)}

document.getElementById('f').onchange=async ev=>{const o=document.getElementById('o');o.textContent='working';try{const u=await gPhoto(ev.target.files[0]);o.textContent='OK '+u.length+' '+u.slice(0,30);document.getElementById('i').src=u}catch(e){o.textContent='FAIL '+(e&&e.message)}};
