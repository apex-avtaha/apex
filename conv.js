/* Runs inside a sandboxed frame with no access to the app: turns HEIC photos and PDF pages into JPEG. */
(function(){
 var libs={};
 function load(src){if(libs[src])return libs[src];libs[src]=new Promise(function(ok,bad){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=function(){delete libs[src];bad(new Error('load'))};document.head.appendChild(s)});return libs[src]}
 function toUrl(blob){return new Promise(function(ok,bad){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=bad;r.readAsDataURL(blob)})}
 function heic(buf){return load('heic2any.min.js').then(function(){return heic2any({blob:new Blob([buf],{type:'image/heic'}),toType:'image/jpeg',quality:0.9})}).then(function(b){return toUrl(Array.isArray(b)?b[0]:b)})}
 var stage='';function pdf(buf){stage='load';var tm=new Promise(function(_,bad){setTimeout(function(){bad(new Error('stuck at '+stage))},20000)});return Promise.race([tm,pdf2(buf)])}
 function pdf2(buf){return load('pdf.worker.min.js').then(function(){return load('pdf.min.js')}).then(function(){
  var lib=window.pdfjsLib||window['pdfjs-dist/build/pdf'];if(!lib)throw new Error('nolib');stage='doc';return lib.getDocument({data:new Uint8Array(buf),isEvalSupported:false,isOffscreenCanvasSupported:false,disableFontFace:true,useSystemFonts:false}).promise}).then(function(doc){stage='page';return doc.getPage(1)}).then(function(p){
  var v=p.getViewport({scale:1}),z=Math.min(3,1200/Math.max(v.width,v.height)),vp=p.getViewport({scale:z}),c=document.createElement('canvas');c.width=Math.round(vp.width);c.height=Math.round(vp.height);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);
  stage='render';return p.render({canvasContext:x,viewport:vp}).promise.then(function(){return c.toDataURL('image/jpeg',0.9)})})}
 addEventListener('message',function(ev){if(ev.source!==parent)return;var d=ev.data||{};if(typeof d.id!=='string'||!(d.buf instanceof ArrayBuffer))return;
  var job=d.kind==='pdf'?pdf(d.buf):heic(d.buf);
  job.then(function(url){if(!/^data:image\/jpeg;base64,/.test(url))throw new Error('bad');parent.postMessage({id:d.id,ok:true,url:url},'*')},function(e){parent.postMessage({id:d.id,ok:false,err:String(e&&e.message||e).slice(0,200)},'*')})});
 parent.postMessage({ready:true},'*');
})();
