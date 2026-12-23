// Local-only imported hero compositing. Images are never sent to a server.
(()=>{
 const defaults=()=>({opacity:70,layer:'over',blend:'normal',x:0,y:0,zoom:100,rotation:0,masks:[]});
 let image=null, objectURL=null, settings=defaults(), drawing=false, start=null, importToken=0;
 const supported=/^image\/(png|jpeg|webp|svg\+xml)$/i;
 const art=$('art'),board=$('artboard'),preview=$('heroImage');
 const controls=['opacity','x','y','zoom','rotation'];
 $('imageSliders').innerHTML=slider('opacity','Opacity',0,100,'%')+slider('x','Horizontal',-100,100,'%')+slider('y','Vertical',-100,100,'%')+slider('zoom','Pattern zoom',25,200,'%')+slider('rotation','Rotation',-180,180,'°');
 function syncLayer(){for(const k of controls){$(k).value=settings[k];$(k+'Value').textContent=settings[k]+$(k).dataset.unit}$('layer').value=settings.layer;$('blend').value=settings.blend;$('blend').disabled=settings.layer==='behind';$('behindHint').hidden=settings.layer!=='behind';$('clearMasks').disabled=!settings.masks.length}
 for(const k of controls)$(k).addEventListener('input',e=>{settings[k]=+e.target.value;$(k+'Value').textContent=settings[k]+$(k).dataset.unit;requestRender()});
 $('layer').onchange=e=>{settings.layer=e.target.value;syncLayer();requestRender()};
 $('blend').onchange=e=>{settings.blend=e.target.value;requestRender()};
 function selectMode(){mode='upload';document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));requestRender()}
 function ownSize(w,h){const select=$('size');let opt=select.querySelector('[data-import-size]');if(!opt){opt=document.createElement('option');opt.dataset.importSize='true';select.prepend(opt)}opt.value=w+','+h;opt.textContent='Imported · '+w+' × '+h;state.w=w;state.h=h;select.value=opt.value}
 async function load(file){
  if(!file||(!supported.test(file.type)&&!(/\.(png|jpe?g|webp|svg)$/i.test(file.name||'')&&!file.type))){toast('Choose a PNG, JPG, WebP or SVG image.');return}
  if(file.size>50*1024*1024){toast('Choose an image smaller than 50 MB.');return}
  const token=++importToken,url=URL.createObjectURL(file),next=new Image();
  try{
   await new Promise((resolve,reject)=>{next.onload=resolve;next.onerror=reject;next.src=url});
   if(token!==importToken){URL.revokeObjectURL(url);return}
   const w=next.naturalWidth,h=next.naturalHeight;if(!w||!h)throw Error('Invalid image');
   if(Math.max(w/h,h/w)>12)throw Error('Image is too narrow or wide');
   // SVG inputs are loaded as images, never inserted as executable markup.
   const limit=Math.min(1,4096/Math.max(w,h)),cw=Math.max(1,Math.round(w*limit)),ch=Math.max(1,Math.round(h*limit));
   if(objectURL)URL.revokeObjectURL(objectURL);
   objectURL=url;image=next;preview.src=url;
   settings=defaults();ownSize(cw,ch);state.transparent=true;state.placement='wrap';state.alignment='center';
   $('importName').textContent=file.name||'Clipboard image';$('importHint').textContent=w+' × '+h+' · Local image';sync();syncLayer();selectMode();toast('Hero image added');
  }catch(e){URL.revokeObjectURL(url);toast('Could not open this image. Try a PNG or JPG.')}
 }
 function remove(){++importToken;if(objectURL)URL.revokeObjectURL(objectURL);objectURL=null;image=null;preview.removeAttribute('src');settings=defaults();stopDrawing();$('size').querySelector('[data-import-size]')?.remove();state.w=DEFAULT.w;state.h=DEFAULT.h;sync();syncLayer();$('importName').textContent='Add your hero design';$('importHint').textContent='Paste an image or drag a file here.';requestRender()}
 $('removeHero').onclick=remove;
 for(const id of ['uploadHero','emptyUpload'])$(id).onclick=()=>$('heroFile').click();
 $('heroFile').onchange=e=>{const file=e.target.files[0];if(file)load(file);e.target.value=''};
 $('pasteHero').onclick=async()=>{try{if(!navigator.clipboard?.read)throw Error('Clipboard unavailable');for(const entry of await navigator.clipboard.read()){const type=entry.types.find(t=>supported.test(t));if(type){const blob=await entry.getType(type);load(new File([blob],'Clipboard image',{type}));return}}toast('No image on clipboard. In Figma, copy as PNG first.')}catch{toast('Press Ctrl / ⌘ + V to paste an image.')}};
 document.addEventListener('paste',e=>{if(e.target.closest('input,textarea,[contenteditable=true]'))return;const file=[...(e.clipboardData?.items||[])].find(i=>i.kind==='file'&&supported.test(i.type))?.getAsFile()||[...(e.clipboardData?.files||[])].find(f=>supported.test(f.type));if(file){e.preventDefault();load(file)}});
 const area=$('artboardArea');
 let dragDepth=0;for(const target of [area,$('importBar')]){
 target.addEventListener('dragenter',e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();dragDepth++;area.classList.add('drag-active')}});
 target.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files')){e.preventDefault();e.dataTransfer.dropEffect='copy'}});
 target.addEventListener('dragleave',()=>{if(--dragDepth<=0){dragDepth=0;area.classList.remove('drag-active')}});
 target.addEventListener('drop',e=>{e.preventDefault();dragDepth=0;area.classList.remove('drag-active');const file=[...e.dataTransfer.files].find(f=>supported.test(f.type)||/\.(png|jpe?g|webp|svg)$/i.test(f.name));if(file)load(file);else toast('Drop a supported image file.')});
 }
 // Draw a normalized rectangle exclusion over the artwork. It remains fixed while patterns shuffle.
 function point(e){const r=board.getBoundingClientRect();return {x:clamp((e.clientX-r.left)/r.width),y:clamp((e.clientY-r.top)/r.height)}}
 function rect(a,b){return {x:Math.min(a.x,b.x),y:Math.min(a.y,b.y),w:Math.abs(a.x-b.x),h:Math.abs(a.y-b.y)}}
 function draft(r){Object.assign($('maskDraft').style,{left:r.x*100+'%',top:r.y*100+'%',width:r.w*100+'%',height:r.h*100+'%'});$('maskDraft').hidden=false}
 function stopDrawing(){drawing=false;start=null;board.classList.remove('mask-drawing');$('drawMask').setAttribute('aria-pressed','false');$('maskDraft').hidden=true;$('maskHint').textContent=settings.masks.length?settings.masks.length+' protected area'+(settings.masks.length===1?'':'s')+'.':'Draw a rectangle to protect text or buttons.'}
 $('drawMask').onclick=()=>{if(drawing){stopDrawing();return}drawing=true;board.classList.add('mask-drawing');$('drawMask').setAttribute('aria-pressed','true');$('maskHint').textContent='Drag across the hero to protect an area.'};
 $('clearMasks').onclick=()=>{settings.masks=[];stopDrawing();syncLayer();requestRender()};
 board.addEventListener('pointerdown',e=>{if(!drawing||mode!=='upload'||!image)return;e.preventDefault();start=point(e);board.setPointerCapture(e.pointerId);draft(rect(start,start))});
 board.addEventListener('pointermove',e=>{if(start)draft(rect(start,point(e)))});
 board.addEventListener('pointerup',e=>{if(!start)return;const r=rect(start,point(e));if(r.w>.005&&r.h>.005)settings.masks.push(r);stopDrawing();syncLayer();requestRender()});
 board.addEventListener('pointercancel',stopDrawing);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawing)stopDrawing()});
 function pattern(transparent=true,o=state,config=settings){
  const W=o.w,H=o.h;const svg=generate(o,{transparent:true});const inner=svg.slice(svg.indexOf('>')+1,svg.lastIndexOf('</svg>'));
  // Multiple exclusions are intersected, so overlapping protected rectangles never restore pixels.
  const defs=config.masks.map((r,i)=>'<clipPath id="protect'+i+'"><path clip-rule="evenodd" d="M0 0H'+W+'V'+H+'H0Z M'+r.x*W+' '+r.y*H+'h'+r.w*W+'v'+r.h*H+'h-'+r.w*W+'Z"/></clipPath>').join('');
  const openings=config.masks.map((_,i)=>'<g clip-path="url(#protect'+i+')">').join('');
  const closing='</g>'.repeat(config.masks.length);
  const transform='translate('+W*(.5+config.x/100)+' '+H*(.5+config.y/100)+') rotate('+config.rotation+') scale('+config.zoom/100+') translate('+(-W/2)+' '+(-H/2)+')';
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><defs>'+defs+'</defs>'+(transparent?'':'<rect width="'+W+'" height="'+H+'" fill="'+o.bg+'"/>')+openings+'<g opacity="'+config.opacity/100+'" transform="'+transform+'">'+inner+'</g>'+closing+'</svg>';
 }
 function render(){
  const active=mode==='upload',ready=active&&!!image;
  $('importBar').hidden=!active;$('importEmpty').hidden=!active||!!image;board.hidden=active&&!image;$('heroControls').hidden=!ready;$('removeHero').hidden=!image;preview.hidden=!ready;
  $('canvasKind').textContent=ready?'Image + SVG':active?'Import image':'SVG vector';$('exportNote').textContent=ready?'Export the pattern separately or save the combined hero as PNG.':'Exports include the pattern only, without preview text or guides.';
  board.classList.toggle('imported',ready);board.classList.toggle('pattern-behind',ready&&settings.layer==='behind');board.style.background=ready?state.bg:'';art.style.mixBlendMode=ready&&settings.layer==='over'?settings.blend:'normal';
  const old=board.querySelectorAll('.protected-guide');old.forEach(n=>n.remove());if(ready&&showGuides)for(const r of settings.masks){const box=document.createElement('div');box.className='protected-guide';box.setAttribute('aria-hidden','true');Object.assign(box.style,{left:r.x*100+'%',top:r.y*100+'%',width:r.w*100+'%',height:r.h*100+'%'});board.append(box)}if(!ready&&drawing)stopDrawing();
 }
 async function composite(c,transparent){
  const ctx=c.getContext('2d'),w=c.width,h=c.height;
  if(!transparent){ctx.fillStyle=state.bg;ctx.fillRect(0,0,w,h)}
  const url=URL.createObjectURL(new Blob([pattern(true)],{type:'image/svg+xml'}));const p=new Image();
  try{await new Promise((res,rej)=>{p.onload=res;p.onerror=rej;p.src=url});const ratio=Math.min(w/image.naturalWidth,h/image.naturalHeight),iw=image.naturalWidth*ratio,ih=image.naturalHeight*ratio;
   const drawHero=()=>ctx.drawImage(image,(w-iw)/2,(h-ih)/2,iw,ih);
   if(settings.layer==='behind'){ctx.drawImage(p,0,0,w,h);drawHero()}else{drawHero();ctx.globalCompositeOperation=settings.blend==='normal'?'source-over':settings.blend;ctx.drawImage(p,0,0,w,h);ctx.globalCompositeOperation='source-over'}
  }finally{URL.revokeObjectURL(url)}
 }
 window.heroStudio={get image(){return image},get settings(){return JSON.parse(JSON.stringify(settings))},restore(config){settings={...defaults(),...config};stopDrawing();syncLayer()},addMasks(rects){settings.masks.push(...rects);stopDrawing();syncLayer();requestRender()},pattern,render,composite,reset(){settings=defaults();stopDrawing();syncLayer()}};
 syncLayer();render();
})();
