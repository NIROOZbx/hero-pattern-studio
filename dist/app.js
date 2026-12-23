const $=id=>document.getElementById(id);let state={...DEFAULT}, mode='hero',showGuides=false,scheduled=false;
const palettes=[['#FFFFFF','#087FCE','#9ADDF5'],['#0C0D0C','#E4E4E4','#646464'],['#F6F5EE','#B88F42','#E8CF8C'],['#FFFAF6','#F26A22','#F5B58C'],['#F9F7FC','#5425B6','#CCB5FA'],['#F5F5F5','#202020','#929292'],['#F6FAF2','#438641','#BBDB92']];
const slider=(id,label,min,max,unit)=>'<div class="slider-row"><div><label for="'+id+'">'+label+'</label><output id="'+id+'Value"></output></div><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="1" aria-label="'+label+'" data-unit="'+unit+'"></div>';
$('sliders').innerHTML=slider('density','Density',5,100,'%')+slider('scale','Scale',5,100,'%')+slider('direction','Direction',0,360,'°');
$('safe-slider').innerHTML=slider('safe','Headline safe area',0,75,'%');
$('patterns').innerHTML=PATTERNS.map(([type,name])=>'<button class="pattern-card" data-type="'+type+'" aria-label="'+name+'"><div class="thumb" aria-hidden="true">'+generate({...DEFAULT,type,w:288,h:180,seed:42,safe:0},{thumb:true})+'</div><strong>'+name+'</strong></button>').join('');
$('palettes').innerHTML=palettes.map((p,i)=>'<button class="palette" data-palette="'+i+'" title="'+['Sky blue','Technical dark','Sand','Orange','Violet','Monochrome','Leaf'][i]+'" aria-label="'+['Sky blue','Technical dark','Sand','Orange','Violet','Monochrome','Leaf'][i]+' palette">'+p.map(c=>'<span style="background:'+c+'"></span>').join('')+'</button>').join('');
function setColors(){for(let key of ['bg','fg','accent']){$(key).value=state[key];$(key+'Hex').value=state[key].toUpperCase()}}
function sync(){setColors();for(let key of ['density','scale','direction','safe']){$(key).value=state[key];$(key+'Value').textContent=state[key]+$(key).dataset.unit}$('seed').value=state.seed;$('alignment').value=state.alignment;$('placement').value=state.placement;$('size').value=state.w+','+state.h;if(!$('size').value)$('size').value='custom';$('transparent').checked=state.transparent}
function render(){
 scheduled=false;const p=PATTERNS.find(p=>p[0]===state.type);$('patternTitle').textContent=p[1];$('description').textContent=p[2];document.querySelectorAll('.pattern-card').forEach(b=>{b.classList.toggle('active',b.dataset.type===state.type);b.setAttribute('aria-pressed',b.dataset.type===state.type)});
 $('art').innerHTML=mode!=='hero'&&window.heroStudio?.image?window.heroStudio.pattern(mode==='upload'):generate(state);
 const board=$('artboard');board.style.aspectRatio=state.w+'/'+state.h;board.classList.toggle('portrait',state.w/state.h<.8);
 const rgb=state.bg.match(/\w\w/g).map(x=>parseInt(x,16));const light=(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])>130;board.style.setProperty('--mock-ink',light?'#161616':'#fafafa');board.style.setProperty('--mock-bg',state.bg);
 $('mock').className='mock '+state.alignment+(state.placement==='wrap'?' wrap-mode':'');$('mock').hidden=mode!=='hero';
 const guide=$('guide');guide.classList.toggle('show',showGuides);const place=state.placement==='auto'?({left:'right',right:'left',center:'bottom'}[state.alignment]):state.placement;
 guide.style.left='0';guide.style.top='0';guide.style.width='100%';guide.style.height='100%';guide.style.borderRadius='0';
 if(place==='wrap'){const x=17+state.safe*.37,y=12+state.safe*.42;guide.style.left=(50-x)+'%';guide.style.top=(50-y)+'%';guide.style.width=(2*x)+'%';guide.style.height=(2*y)+'%';guide.style.borderRadius='20%'}
 else if(place==='right'||place==='left'){guide.style.left=place==='left'?(100-state.safe)+'%':'0';guide.style.width=state.safe+'%'}
 else if(place==='top'||place==='bottom'){guide.style.top=place==='top'?(100-state.safe)+'%':'0';guide.style.height=state.safe+'%'}
 else guide.classList.remove('show');
 $('safe').disabled=['full','radial','diagonal','corner','fade','asymmetric','edge'].includes(place);
 $('dimensions').textContent=state.w+' × '+state.h;window.heroStudio?.render();window.studioAdvanced?.render();
}
function requestRender(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
function change(key,value){state[key]=value;requestRender()}
for(let key of ['density','scale','direction','safe'])$(key).addEventListener('input',e=>{change(key,+e.target.value);$(key+'Value').textContent=e.target.value+e.target.dataset.unit});
for(let key of ['bg','fg','accent']){
 $(key).addEventListener('input',e=>{change(key,e.target.value);$(key+'Hex').value=e.target.value.toUpperCase()});
 $(key+'Hex').addEventListener('change',e=>{let v=e.target.value.trim();if(!v.startsWith('#'))v='#'+v;if(/^#[0-9a-f]{6}$/i.test(v)){change(key,v);$(key).value=v;e.target.value=v.toUpperCase()}else{e.target.value=state[key];toast('Enter a six-digit HEX color.')}});
}
$('patterns').addEventListener('click',e=>{const b=e.target.closest('[data-type]');if(b)change('type',b.dataset.type)});
$('palettes').addEventListener('click',e=>{const b=e.target.closest('[data-palette]');if(b){[state.bg,state.fg,state.accent]=palettes[+b.dataset.palette];setColors();requestRender()}});
$('seed').addEventListener('input',e=>{if(e.target.value!=='')change('seed',Math.min(999999999,Math.max(0,Math.floor(+e.target.value)||0)))});
$('seed').addEventListener('change',()=>{$('seed').value=state.seed});
function reseed(){change('seed',Math.floor(Math.random()*999999));$('seed').value=state.seed}
$('shuffleSeed').onclick=reseed;function randomize(){if(window.studioAdvanced){window.studioAdvanced.randomize(false);return}state.seed=Math.floor(Math.random()*999999);state.density=Math.round(30+Math.random()*55);state.scale=Math.round(18+Math.random()*62);state.direction=Math.round(Math.random()*360);sync();requestRender()}$('random').onclick=randomize;$('shuffleAll').onclick=()=>{if(window.studioAdvanced){window.studioAdvanced.randomize(true);return}const types=PATTERNS.filter(p=>p[0]!==state.type);state.type=types[Math.floor(Math.random()*types.length)][0];randomize()};
$('reset').onclick=()=>{state={...DEFAULT,type:state.type,...(mode==='upload'&&window.heroStudio?.image?{w:state.w,h:state.h,transparent:true}: {})};window.heroStudio?.reset();window.studioAdvanced?.reset();sync();requestRender();toast('Properties reset')};
$('placement').onchange=e=>{state.placement=e.target.value;if(state.placement==='wrap'){state.alignment='center';state.safe=Math.max(55,state.safe)}else if(state.placement==='left')state.alignment='right';else if(state.placement==='right')state.alignment='left';else if(state.placement==='bottom'||state.placement==='top')state.alignment='center';sync();requestRender()};
$('alignment').onchange=e=>change('alignment',e.target.value);$('size').onchange=e=>{if(e.target.value==='custom'){$('customDimensions').hidden=false;return}[state.w,state.h]=e.target.value.split(',').map(Number);$('customDimensions').hidden=true;requestRender()};
$('transparent').onchange=e=>state.transparent=e.target.checked;
$('modes').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){mode=b.dataset.mode;document.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('active',x===b));requestRender()}};
$('guides').onclick=()=>{showGuides=!showGuides;$('guides').classList.toggle('active',showGuides);$('guides').setAttribute('aria-pressed',showGuides);requestRender()};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('artboardArea').requestFullscreen()}catch{toast('Fullscreen is not available here.')}};
let toastTimer;function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2300)}
function fileName(ext){return 'hero-'+state.type+'-'+state.seed+'.'+ext}
function patternSvg(transparent){return mode!=='hero'&&window.heroStudio?.image?window.heroStudio.pattern(transparent):generate(state,{transparent})}
function saveBlob(blob,ext){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=fileName(ext);document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function downloadSvg(transparent=state.transparent){saveBlob(new Blob([patternSvg(transparent)],{type:'image/svg+xml;charset=utf-8'}),'svg');toast('SVG downloaded')}
$('download').onclick=()=>downloadSvg();
$('copy').onclick=async()=>{const svg=patternSvg(state.transparent);try{await navigator.clipboard.writeText(svg);toast('SVG copied to clipboard')}catch{const ta=document.createElement('textarea');ta.value=svg;document.body.append(ta);ta.select();const ok=document.execCommand('copy');ta.remove();toast(ok?'SVG copied to clipboard':'Clipboard unavailable. Download SVG instead.')}};
$('export').onclick=()=>{$('exportTransparent').checked=state.transparent;const imported=mode==='upload'&&!!window.heroStudio?.image;$('exportContentLabel').hidden=!imported;$('exportContent').value='pattern';formatChange();$('exportDialog').showModal()};
function formatChange(){const combined=!$('exportContentLabel').hidden&&$('exportContent').value==='combined';if(combined)$('format').value='png';$('format').disabled=combined;$('resolutionLabel').hidden=$('format').value!=='png';$('exportDescription').textContent=combined?'Download your imported hero with the pattern applied.':'Download the pattern separately, without preview content or guides.'}
$('format').onchange=formatChange;$('exportContent').onchange=formatChange;formatChange();
$('confirmExport').onclick=async()=>{const transparent=$('exportTransparent').checked;state.transparent=transparent;$('transparent').checked=transparent;if($('format').value==='svg'){downloadSvg(transparent);$('exportDialog').close();return}const button=$('confirmExport');button.disabled=true;button.textContent='Rendering PNG…';try{const svg=patternSvg(transparent),url=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml;charset=utf-8'}));const img=new Image();try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url});const r=$('resolution').value,scale=r==='native'?1:r==='4k'?3840/Math.max(state.w,state.h):2;const c=document.createElement('canvas');c.width=Math.round(state.w*scale);c.height=Math.round(state.h*scale);if(!$('exportContentLabel').hidden&&$('exportContent').value==='combined'){await window.heroStudio.composite(c,transparent)}else c.getContext('2d').drawImage(img,0,0,c.width,c.height);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw Error('PNG failed');saveBlob(blob,'png');toast('PNG downloaded · '+c.width+' × '+c.height);$('exportDialog').close()}finally{URL.revokeObjectURL(url)}}catch{toast('Could not export PNG. Try SVG or a smaller size.')}finally{button.disabled=false;button.innerHTML='Download file <span>↓</span>'}};
$('exportDialog').addEventListener('click',e=>{if(e.target===$('exportDialog'))$('exportDialog').close()});
sync();render();
