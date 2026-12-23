const PATTERNS=[
['pixel','Pixel terrain','Organic shapes built from a structured pixel grid.'],
['dither','Dither gradient','A textured gradient made from discrete square pixels.'],
['flow','Flow field','Curving streams following a mathematical vector field.'],
['halftone','Halftone','A field of variable-sized dots with an organic rhythm.'],
['blueprint','Blueprint','Precise grids and layered architectural geometry.'],
['ribbons','Chromatic ribbons','Color-interpolated curves with a flowing, spectral look.'],
['ascii','ASCII landscape','Digital terrain formed from a density of typed characters.'],
['voronoi','Voronoi','Organic cellular geometry from a set of seeded points.'],
['contours','Contours','Nested topographic rings that trace an imaginary landscape.'],
['truchet','Truchet tiles','Curved geometric tiles that form a continuous maze.'],
['warp','Warped grid','A structured grid distorted by a smooth mathematical field.'],
['orbit','Orbital geometry','Concentric and offset rings forming a striking optical rhythm.']
];
const DEFAULT={type:'pixel',bg:'#FFFFFF',fg:'#087FCE',accent:'#9ADDF5',density:58,scale:44,direction:0,seed:42,safe:40,placement:'wrap',alignment:'center',w:1440,h:810,transparent:false};
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function rng(seed){let x=(seed|0)||1;return()=>{x=(x+0x6D2B79F5)|0;let t=Math.imul(x^(x>>>15),1|x);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
const f=n=>Number(n.toFixed(2));
function blend(a,b,t){const p=a.match(/\w\w/g).map(x=>parseInt(x,16)),q=b.match(/\w\w/g).map(x=>parseInt(x,16));return '#'+p.map((v,i)=>Math.round(v+(q[i]-v)*clamp(t)).toString(16).padStart(2,'0')).join('')}
function generate(o,{thumb=false,transparent=false}={}){
 const W=o.w,H=o.h,base=Math.min(W,H),rnd=rng(o.seed),d=o.density/100,s=o.scale/100,phase=rnd()*6.28,phase2=rnd()*6.28,fg=o.fg,ac=o.accent,bg=o.bg;
 const safe=thumb?0:o.safe/100;
 let X=0,Y=0,A=W,B=H;
 const placement=thumb?'full':(o.placement||'auto');
 const side=placement==='auto'?({left:'right',right:'left',center:'bottom'}[o.alignment]||'right'):placement;
 if(side==='right'){X=W*safe;A=W-X}else if(side==='left'){A=W*(1-safe)}else if(side==='bottom'){Y=H*safe;B=H-Y}else if(side==='top'){B=H*(1-safe)}
 const wrap=side==='wrap'&&safe>0, full=side==='full'||(side==='wrap'&&!safe);
 // All geometry is generated around the available composition, then clipped at the safe zone.
 const step=base*(.012+.067*s)/(0.72+d*.55)*(thumb?1.45:1);
 const sw=base*(.0013+.0025*s)*(thumb?2:1), out=[];
 const rect=(x,y,w,h,c=fg,opacity=1)=>out.push('<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" fill="'+c+'"'+(opacity<1?' opacity="'+f(opacity)+'"':'')+'/>');
 const circle=(x,y,r,c=fg,opacity=1)=>{if(r>0)out.push('<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" fill="'+c+'"'+(opacity<1?' opacity="'+f(opacity)+'"':'')+'/>')};
 const path=(p,c=fg,width=sw,opacity=1,fill='none')=>out.push('<path d="'+p+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+f(width)+'" stroke-linejoin="round" stroke-linecap="round"'+(opacity<1?' opacity="'+f(opacity)+'"':'')+'/>');
 const n=(x,y)=>Math.sin(x*4.4+y*2.7+phase)*.48+Math.cos(x*8.4-y*3.8+phase2)*.27+Math.sin(x*15.8+y*11.2+phase)*.12;
 // Seeded rounded-rectangle opening with a scalloped, blocky perimeter.
 const rx=.17+safe*.37, ry=.12+safe*.42;
 function edge(x,y){
   const u=x/W-.5,v=y/H-.5,a=o.direction*Math.PI/180,uu=u*Math.cos(a)+v*Math.sin(a),vv=-u*Math.sin(a)+v*Math.cos(a);
   const wave=.12*Math.sin(uu*18+vv*11+phase)+.07*Math.cos(uu*32-vv*24+phase2)+.045*Math.sin(uu*55+vv*39+phase);
   return Math.pow(Math.pow(Math.abs(u/rx),4)+Math.pow(Math.abs(v/ry),4),.25)-1+wave;
 }
 const angle=o.direction*Math.PI/180;const cx=X+A/2,cy=Y+B/2;const cs=Math.cos(angle),sn=Math.sin(angle);
 // Sample grid-based patterns using a rotated coordinate field, keeping the pixels crisp.
 function field(x,y){return [((x-cx)*cs+(y-cy)*sn)/A+.5, (-(x-cx)*sn+(y-cy)*cs)/B+.5]}
 if(['pixel','dither','halftone','ascii'].includes(o.type)){
   const k=o.type==='dither'?step*.47:o.type==='ascii'?step*.73:step;
   for(let y=Y;y<Y+B;y+=k)for(let x=X;x<X+A;x+=k){
     const [u,v]=field(x+k/2,y+k/2),noise=n(u,v),r=rnd();
     const e=wrap?edge(x+k/2,y+k/2):0;
     const terrain=wrap?clamp(.25+e*.78+d*.22+noise*.2):full?clamp(.04+d*.56+noise*.68):(side==='left'?1-u:u)*.83+(side==='top'?1-v:v)*.48+noise*.21+d*.72-.67;
     if(o.type==='pixel'){
       if(wrap){
         if(e>.48+(1-d)*.2)rect(x,y,k+.1,k+.1,fg);
         else if(e>.25+(1-d)*.1)rect(x,y,k+.1,k+.1,blend(fg,ac,.38));
         else if(e>.10)rect(x,y,k+.1,k+.1,blend(fg,ac,.8));
         else if(e>.015&&r<.6)rect(x,y,k+.1,k+.1,ac,.68);
       }else if(terrain>.4||terrain>.22&&r<clamp((terrain-.22)*5))rect(x,y,k+.1,k+.1,terrain>.65&&r>.96?ac:fg);
       else if(terrain>.06&&r<(terrain-.06)*.65)rect(x,y,k*.98,k*.98,r>.8?ac:fg, .9);
     }else if(o.type==='dither'){
       const probability=clamp((terrain-.13)*1.45); const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];const b=(bayer[(Math.floor((y-Y)/k)%4)*4+Math.floor((x-X)/k)%4]+.5)/16;
       if(probability>b*.75+r*.25)rect(x,y,k*.87,k*.87,fg);
     }else if(o.type==='halftone'){
       const size=clamp((terrain-.02)*.95);circle(x+k/2,y+k/2,k*.48*Math.pow(size,1.15),blend(fg,ac,clamp(noise+.3)*.4));
     }else{
       const val=clamp(terrain);if(val>.18&&r<val+.18){const chars='.:+*ox#@';const char=chars[Math.min(7,Math.floor(val*8))];out.push('<text x="'+f(x+k*.5)+'" y="'+f(y+k*.76)+'" text-anchor="middle" font-family="monospace" font-size="'+f(k*.78)+'" fill="'+fg+'" opacity="'+f(.4+.6*val)+'">'+char+'</text>')}
     }
   }
 } else{
   // Rotated linework extends beyond its clipped artboard so no corners are exposed.
   const R=Math.hypot(A,B)/2, L=cx-R,T=cy-R,D=R*2, count=Math.max(5,Math.round((11+48*d)/(0.6+s)*(thumb?.68:1)));
   out.push('<g transform="rotate('+f(o.direction)+' '+f(cx)+' '+f(cy)+')">');
   if(o.type==='flow'||o.type==='ribbons'||o.type==='warp'){
     const lines=o.type==='warp'?Math.round(count*.65):count;
     for(let i=0;i<lines;i++){
       let p='';for(let j=0;j<=90;j++){const t=j/90, x=L+D*t,y=T+D*i/(lines-1)+Math.sin(t*4.8+phase+i*.045)*D*(.055+.10*s)+Math.cos(t*8.5+phase2+i*.11)*D*.037;p+=(j?' L':'M')+f(x)+' '+f(y)}
       path(p,o.type==='ribbons'?blend(fg,ac,i/(lines-1)):i%6===0?ac:fg,o.type==='ribbons'?sw*2.8:sw*.86,o.type==='warp'?.7:.9)
     }
     if(o.type==='warp')for(let i=0;i<lines;i++){let p='';for(let j=0;j<=70;j++){let t=j/70,y=T+D*t,x=L+D*i/(lines-1)+Math.sin(t*5+phase+i*.15)*D*.055;p+=(j?' L':'M')+f(x)+' '+f(y)}path(p,fg,sw*.7,.65)}
   }else if(o.type==='blueprint'){
     const k=step*1.7;
     for(let x=L;x<L+D;x+=k)path('M'+f(x)+' '+f(T)+' V'+f(T+D),fg,sw*.62,.26);
     for(let y=T;y<T+D;y+=k)path('M'+f(L)+' '+f(y)+' H'+f(L+D),fg,sw*.62,.26);
     const q=Math.round(6+d*12),z=Math.min(A,B)*(.30+s*.24);
     for(let i=0;i<q;i++){const x=cx-z*.5+i*z*.045,y=cy-z*.58+i*z*.056;out.push('<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(z)+'" height="'+f(z)+'" fill="'+bg+'" fill-opacity=".18" stroke="'+(i===q-1?ac:fg)+'" stroke-width="'+f(sw*1.1)+'"/>')}
     for(let i=0;i<q;i++){let x=L+Math.floor(rnd()*D/k)*k,y=T+Math.floor(rnd()*D/k)*k;path('M'+f(x-k*.12)+' '+f(y)+' h'+f(k*.24)+' M'+f(x)+' '+f(y-k*.12)+' v'+f(k*.24),fg,sw)}
   }else if(o.type==='contours'||o.type==='orbit'){
     const rings=Math.round(count*.8);
     for(let i=1;i<=rings;i++){let r=R*i/rings*1.25,p='',off=(i/rings)*R*.15;for(let j=0;j<=120;j++){const a=j/120*Math.PI*2;let mod=o.type==='contours'?1+.13*Math.sin(a*3+phase+i*.09)+.08*Math.cos(a*5+phase2-i*.05):1;let x=cx+Math.cos(a)*r*mod+off*Math.sin(phase),y=cy+Math.sin(a)*r*mod*(o.type==='contours'?.75:1)+off*Math.cos(phase);p+=(j?' L':'M')+f(x)+' '+f(y)}path(p+' Z',i%7===0?ac:fg,sw*(i%7===0?1.7:.9),.9)}
   }else if(o.type==='truchet'){
     const k=step*2;
     for(let x=L;x<L+D;x+=k)for(let y=T;y<T+D;y+=k){
       if(rnd()<d*.96+.08){const a=rnd()>.5;let p=a?'M'+f(x)+' '+f(y+k/2)+' Q'+f(x+k/2)+' '+f(y+k/2)+' '+f(x+k/2)+' '+f(y)+' M'+f(x+k)+' '+f(y+k/2)+' Q'+f(x+k/2)+' '+f(y+k/2)+' '+f(x+k/2)+' '+f(y+k):'M'+f(x)+' '+f(y+k/2)+' Q'+f(x+k/2)+' '+f(y+k/2)+' '+f(x+k/2)+' '+f(y+k)+' M'+f(x+k)+' '+f(y+k/2)+' Q'+f(x+k/2)+' '+f(y+k/2)+' '+f(x+k/2)+' '+f(y);path(p,rnd()>.83?ac:fg,k*.13)}
     }
   }else if(o.type==='voronoi'){
     const sites=Array.from({length:Math.round(14+count*1.6)},()=>[L+rnd()*D,T+rnd()*D]);
     for(let i=0;i<sites.length;i++){
       const [x,y]=sites[i];let poly=[[L,T],[L+D,T],[L+D,T+D],[L,T+D]];
       for(let j=0;j<sites.length&&poly.length;j++){if(i===j)continue;const [xx,yy]=sites[j],dx=xx-x,dy=yy-y,c=(xx*xx+yy*yy-x*x-y*y)/2;let next=[];for(let k=0;k<poly.length;k++){let a=poly[k],b=poly[(k+1)%poly.length],da=a[0]*dx+a[1]*dy-c,db=b[0]*dx+b[1]*dy-c;if(da<=0)next.push(a);if((da<=0)!==(db<=0)){const t=da/(da-db);next.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}poly=next}
       if(poly.length){const t=rnd();out.push('<polygon points="'+poly.map(p=>p.map(f).join(',')).join(' ')+'" fill="'+(t>.87?ac:t<.13?fg:'none')+'" fill-opacity="'+(t>.87?.65:.12)+'" stroke="'+fg+'" stroke-width="'+f(sw*.8)+'"/>')}
     }
   }
   out.push('</g>');
 }
 // Background can be omitted without altering geometry; preview composition uses a simple vector clipping region.
 const id='clip'+o.type+(thumb?'thumb':'main');
 let clip='<rect x="'+f(X)+'" y="'+f(Y)+'" width="'+f(A)+'" height="'+f(B)+'"/>';
 if(wrap&&o.type!=='pixel'){
   // Each contiguous visible row is one vector rectangle for efficient Figma import.
   const tile=Math.max(base*.014,Math.min(base*.042,step*.74));
   let clipD='';
   const run=(x,y,w,h)=>{clipD+='M'+f(x)+' '+f(y)+'h'+f(w)+'v'+f(h)+'h-'+f(w)+'Z'};
   for(let y=0;y<H;y+=tile){
     let start=-1;
     for(let x=0;x<=W+tile*.5;x+=tile){
       const visible=x<W&&edge(Math.min(W,x+tile/2),Math.min(H,y+tile/2))>0;
       if(visible&&start<0)start=x;
       if(!visible&&start>=0){run(start,y,Math.min(W,x)-start+.2,Math.min(H-y,tile)+.2);start=-1}
     }
     if(start>=0)run(start,y,W-start,Math.min(H-y,tile)+.2);
   }
   clip='<path d="'+clipD+'"/>';
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'"><defs><clipPath id="'+id+'">'+clip+'</clipPath></defs>'+(transparent?'':'<rect width="'+W+'" height="'+H+'" fill="'+bg+'"/>')+'<g '+(o.type==='pixel'||o.type==='dither'?'shape-rendering="crispEdges" ':'')+'clip-path="url(#'+id+')">'+out.join('')+'</g></svg>';
}
if(typeof module!=='undefined')module.exports={generate,PATTERNS,DEFAULT};
