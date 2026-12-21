const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
function gImg(src,revoke){return new Promise((ok,bad)=>{const im=new Image();im.onload=()=>{if(revoke)URL.revokeObjectURL(src);ok(im)};im.onerror=()=>{if(revoke)URL.revokeObjectURL(src);bad(new Error('decode'))};im.src=src})}
function gFit(im,side,max){const z=Math.min(1,side/im.naturalWidth,side/im.naturalHeight),cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(im.naturalWidth*z));cv.height=Math.max(1,Math.round(im.naturalHeight*z));const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);
 let q=0.85,d=cv.toDataURL('image/jpeg',q);while(d.length>max&&q>0.3){q-=0.1;d=cv.toDataURL('image/jpeg',q)}return{d,w:cv.width,h:cv.height}}
const convQ={};let convP=null;
function conv(){if(convP)return convP;convP=new Promise((ok,bad)=>{const f=document.createElement('iframe');f.setAttribute('sandbox','allow-scripts');f.setAttribute('aria-hidden','true');f.tabIndex=-1;f.style.cssText='position:fixed;width:2px;height:2px;border:0;bottom:0;left:0;opacity:.01;pointer-events:none';f.src='conv.html?v=test5';
 const t=setTimeout(()=>{convP=null;f.remove();bad(new Error('timeout'))},30000);
 addEventListener('message',ev=>{if(ev.source!==f.contentWindow)return;const d=ev.data||{};if(d.ready){clearTimeout(t);ok(f);return}const q=convQ[d.id];if(!q)return;delete convQ[d.id];if(d.ok&&typeof d.url==='string'&&/^data:image\/jpeg;base64,/.test(d.url))q[0](d.url);else q[1](new Error('conv '+(d.err||'')))});
 document.body.append(f)});return convP}
/* one file -> a full-size photo (whole body, not cropped) and a small preview */
async function gPhoto(file,face){const nm=(file.name||'').toLowerCase(),ty=(file.type||'').toLowerCase(),isPdf=ty==='application/pdf'||/\.pdf$/.test(nm);let im=null;
 if(!isPdf){try{im=await gImg(URL.createObjectURL(file),true)}catch(_){}}
 if(!im){if(file.size>40e6)throw new Error('big');const f=await conv(),buf=await file.arrayBuffer(),id=uid();
  const url=await new Promise((ok,bad)=>{convQ[id]=[ok,bad];setTimeout(()=>{if(convQ[id]){delete convQ[id];bad(new Error('timeout'))}},90000);f.contentWindow.postMessage({id,kind:isPdf?'pdf':'heic',buf},'*',[buf])});im=await gImg(url)}
 if(face)return{face:gFit(im,480,70000).d};const full=gFit(im,1600,700000),th=gFit(im,320,30000);return{id:uid(),full:full.d,t:th.d,w:full.w,h:full.h}}

document.getElementById('f').onchange=async ev=>{const o=document.getElementById('o');o.textContent='working';try{const u=await gPhoto(ev.target.files[0]);o.textContent='OK '+u.full.length+' '+u.t.length+' '+u.w+'x'+u.h;document.getElementById('i').src=u.full}catch(e){o.textContent='FAIL '+(e&&e.message)}};
