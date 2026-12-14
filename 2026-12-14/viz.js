(()=>{
const root=document.getElementById('cd-lunar-drive'),q=s=>root.querySelector(s),canvas=q('canvas'),ctx=canvas.getContext('2d'),slider=q('input'),run=q('.run'),prev=q('.keysteps button'),next=q('.keysteps button:last-child'),[relief,plan,follow]=root.querySelectorAll('.actions button');
const {raw,dh,ds,sections}=window.APOLLO;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sq=Math.sqrt,cos=Math.cos,sin=Math.sin,PI=Math.PI;
const stops=['Lander','Steno crater','South Massif','Lara crater','Shorty crater','Camelot crater','North Massif','North Massif','Sculptured Hills','Van Serg crater'];

const tracks=[],markers=[],home=raw[0][0][0];
let km=0,no=0;
for(let i=0;i<3;i++){
 const [points,keys]=raw[i],knots=[0,...keys,points.length-1];
 const distances=[km];
 for(let j=1;j<knots.length;j++){
  const a=knots[j-1],b=knots[j];
  let length=0;
  for(let k=a+1;k<=b;k++){length+=Math.hypot(points[k][0]-points[k-1][0],points[k][1]-points[k-1][1]);distances[k]=length}
  const ds=sections[i][j-1];
  for(let k=a+1;k<=b;k++)distances[k]=km+ds*distances[k]/length;
  km+=ds;
  if(j<knots.length-1)markers.push({no:++no,s:km,p:points[b],drive:i});
 }
 tracks.push({points,distances,from:distances[0],to:km});
}
const total=km,steps=[0,...markers.map(m=>m.s),2530,20677,total].sort((a,b)=>a-b);
for(const v of steps.slice(1,-1)){const t=document.createElement('span');t.style.left=100*v/total+'%';q('.line').append(t)}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let W,H,D,ready=false,paper,ink,dim,red,X,Y,sc,ca,sa,ct,st,small,bg=document.createElement('canvas'),bgctx=bg.getContext('2d'),texture,elevation;
let flying=false,cx,cy,cz,focal,range;let s=10754,az=.31,tilt=.57,flat=false,orbit=null,playing=false,playId=0,drag=null,camera=0,visibleMarkers=[],fps=0;
function remember(){
 CD.state.set({m:Math.round(s),view:flying?'follow':flat?'overhead':null,angle:!flat&&Math.abs(az-.31)>.001?az.toFixed(3):null});
}
const pos=CD.state.get('m');
if(pos!==null&&Number.isFinite(+pos))s=clamp(+pos,0,total);
flat=CD.state.get('view')==='overhead';flying=CD.state.get('view')==='follow';
if(flat){tilt=PI/2;az=0}else if(CD.state.get('angle')&&Number.isFinite(+CD.state.get('angle')))az=+CD.state.get('angle')%(2*PI);
function locate(){
 const index=s<=2530?0:s<=20677?1:2,t=tracks[index];
 let j=1;while(j<t.distances.length-1&&t.distances[j]<s)j++;
 let i=j-1;while(i>0&&t.distances[i]===t.distances[j])i--;
 const f=clamp((s-t.distances[i])/(t.distances[j]-t.distances[i]||1),0,1);
 const pos=t.points[i].map((v,k)=>mix(v,t.points[j][k],f));
 const station=markers.find(m=>Math.abs(m.s-s)<1);
 const gap=station?.no===2?window.APOLLO.farthestM:Math.hypot(pos[0]-home[0],pos[1]-home[1])*.9985;
 const goal=markers.find(m=>m.drive===index&&m.s>s);const name=station?'Stop '+station.no+' · '+stops[station.no]:gap<15?(s===0?'At the lander':'Back at the lander'):'Drive '+(index+1)+' · '+(goal?'To '+stops[goal.no]:'Returning to lander');
 return {index,pos,station,gap,name,j};
}
function setUI(a){
 slider.value=Math.round(s);q('.line i').style.width=100*s/total+'%';
 const d=(s/1000).toFixed(1)+' km driven · '+(a.gap/1000).toFixed(1)+' km from lander';
 q('.stop').textContent=a.name;q('.distance').textContent=d;
 slider.setAttribute('aria-valuetext',a.name+', '+d);
 if(!playing)CD.announce(a.name+', '+d);relabel();prev.disabled=s<1;next.disabled=s>=total-1;
}
function relabel(){
 plan.setAttribute('aria-pressed',String(flat));relief.setAttribute('aria-pressed',String(!flat&&!flying));follow.setAttribute('aria-pressed',String(flying));root.dataset.fly=String(flying);
 document.querySelector('.gesture').textContent=flat?'North up · Tap a stop':'Drag to rotate · Tap a stop';
}
function palette(){
 function get(n){const x=document.createElement('span');x.style.color='var(--'+n+')';root.append(x);const c=getComputedStyle(x).color;x.remove();return c}
 paper=get('page');ink=get('ink');dim=get('dim');red=get('red');
}
function elev(x,y){
 const u=clamp((x+8400)/40,0,419.999),v=clamp((6300-y)/40,0,314.999),i=u|0,j=v|0,k=421*j+i;
 return mix(mix(elevation[k],elevation[k+1],u-i),mix(elevation[k+421],elevation[k+422],u-i),v-j)*.5;
}
const base=-900;
function project(x,y,h=elev(x,y)){return [X+sc*(ca*x+sa*y),Y+sc*((sa*x-ca*y)*st-h*ct)]}
function setup(){
 ca=cos(az);sa=sin(az);ct=cos(tilt);st=sin(tilt);
 const w=Math.abs(ca)*16800+Math.abs(sa)*12600;
 let min=Infinity,max=-Infinity;
 for(let j=0;j<316;j+=3)for(let i=0;i<421;i+=3){
  const y=st*(sa*(i*40-8400)-ca*(6300-j*40));
  min=Math.min(min,y-elevation[421*j+i]*.5*ct);max=Math.max(max,y-base*ct)
 }
 const reserve=root.classList.contains('tile')?5:small?54:36;
 sc=Math.min(W*.975/w,(H-reserve-20)/(max-min));
 X=W/2;Y=reserve+(H-reserve-12)/2-(min+max)*sc/2;
}
// Orthographic height-field renderer. March each image column from front to back.
function raster(coarse){
 setup();
 const ratio=coarse?.86:Math.min(2.35,D+.4),w=Math.round(W*ratio),h=Math.round(H*ratio);
 bg.width=w;bg.height=h;
 const img=bgctx.createImageData(w,h),pixels=new Uint32Array(img.data.buffer),lookup=new Uint32Array(256);
 for(let k=0;k<256;k++){
  const r=Math.min(255,k+1),g=k,b=Math.max(0,k-3);
  lookup[k]=0xff000000|(b<<16)|(g<<8)|r;
 }
 const unit=1/(ratio*sc),step=unit*(coarse?.93:.58);
 const elevs=elevation,tex=texture;
 for(let ix=0;ix<w;ix++){
  const a=(ix+.5-X*ratio)*unit;
  let left=-1e10,right=1e10;
  if(Math.abs(sa)>1e-8){let b=(-8400-ca*a)/sa,c=(8400-ca*a)/sa;left=Math.max(left,Math.min(b,c));right=Math.min(right,Math.max(b,c))}
  else if(Math.abs(ca*a)>8400)continue;
  if(Math.abs(ca)>1e-8){let b=(sa*a-6300)/ca,c=(sa*a+6300)/ca;left=Math.max(left,Math.min(b,c));right=Math.min(right,Math.max(b,c))}
  else if(Math.abs(sa*a)>6300)continue;
  if(left>=right)continue;
  let top=Math.min(h-1,Math.round(Y*ratio+(right*st-base*ct)/unit)),prevLum=0;
  for(let depth=right;depth>=left;depth-=step){
   const x=ca*a+sa*depth,y=sa*a-ca*depth;
   const u=Math.max(0,Math.min(419.9999,(x+8400)*.025)),v=Math.max(0,Math.min(314.9999,(6300-y)*.025));
   const col=u|0,row=v|0,idx=row*421+col,fx=u-col,fy=v-row;
   const z=((1-fy)*((1-fx)*elevs[idx]+fx*elevs[idx+1])+fy*((1-fx)*elevs[idx+421]+fx*elevs[idx+422]))*.5;
   const py=Math.max(0,Math.round(Y*ratio+(depth*st-z*ct)/unit));
   if(py>top&&depth!==right)continue;
   const tu=u*4,tv=v*4,tx=tu|0,ty=tv|0,off=(ty*1681+tx)*4,ax=tu-tx,ay=tv-ty;
   const lum=((1-ay)*((1-ax)*tex[off]+ax*tex[off+4])+ay*((1-ax)*tex[off+6724]+ax*tex[off+6728]));
   if(depth===right){
    const primary=Math.abs(x)>8399.999;
    const shade=primary?(x>0?78:38):(y>0?44:86);
    for(let j=top;j>py;j--){
     const metres=(top-j)*unit/Math.max(.01,ct);
     let c=shade+Math.min(30,metres*.011)+((ix*31+j*129+ix*j)%11)-6;
     if(metres%500<Math.min(100,unit*1.3))c+=24;
     if(j===top)c=22;
     pixels[j*w+ix]=lookup[c|0];
    }
    top=py;
   }
   const span=Math.max(1,top-py+1);
   for(let j=py;j<=top;j++){
    const val=lum+(prevLum-lum)*(j-py)/span;
    pixels[j*w+ix]=lookup[val|0];
   }
   top=py-1;prevLum=lum;
  }
 }
 bgctx.putImageData(img,0,0);
}
function lines(points,color,width,dash=[]){
 ctx.beginPath();ctx.setLineDash(dash);
 points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();ctx.setLineDash([]);
}
function dot([x,y],r,fill,stroke,l=1.4){
 ctx.beginPath();ctx.arc(x,y,r,0,2*PI);ctx.fillStyle=fill;ctx.fill();
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=l;ctx.stroke()}
}
function caption(text,x,y,bg,fg,sz=12){
 ctx.font='400 '+sz+'px "Ioskeley Mono",monospace';const w=ctx.measureText(text).width+12;
 x=clamp(x,1+w/2,W-w/2-1);y=clamp(y,12,H-12);
 ctx.fillStyle=bg;ctx.fillRect(x-w/2,y-10,w,20);
 ctx.fillStyle=fg;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,x,y+.5);
}
function pov(p){
 const x=p[0]-cx,y=p[1]-cy,z=elev(...p)-cz,dist=sa*x-ca*y,depth=range-dist*ct-z*st;
 if(depth<180)return null;
 return [W*.5+focal*(ca*x+sa*y)/depth,Y+focal*(dist*st-z*ct)/depth];
}
function ground(a,fast){
 const ratio=fast?.86:1.65,w=Math.round(W*ratio),h=Math.round(H*ratio);
 bg.width=w;bg.height=h;
 const img=bgctx.createImageData(w,h),p=new Uint32Array(img.data.buffer),tex=texture;
 p.fill(0xff090807);
 const colors=new Uint32Array(256);
 for(let k=0;k<256;k++)colors[k]=0xff000000|Math.max(0,k-2)<<16|k<<8|k;
 [cx,cy]=a.pos;cz=elev(cx,cy);
 ca=cos(az);sa=sin(az);ct=cos(.46);st=sin(.46);
 focal=H*1.29;range=2170;Y=H*.59;
 const minD=range*ct,inc=fast?1.018:1.0065;
 const heights=elevation;
 for(let i=0;i<w;i++){
  const q=(i+.5-w/2)/(focal*ratio);
  let top=h-1,prior=0;
  for(let L=280;L<17300;L*=inc){
   const d=minD-L;
   let x=cx+q*(range-d*ct)*ca+sa*d,y=cy+q*(range-d*ct)*sa-ca*d;
   if(x<=-8400||x>=8400||y<=-6300||y>=6300)continue;
   let u=(x+8400)*.025,v=(6300-y)*.025;
   const bias=(heights[(u|0)+(v|0)*421]*.5-cz)*st*q*.025;
   u-=bias*ca;v+=bias*sa;
   if(u<=0||u>=420||v<=0||v>=315)continue;
   const k=421*(v|0)+(u|0),du=u%1,dv=v%1;
   const z=((1-du)*(heights[k]*(1-dv)+heights[k+421]*dv)+du*(heights[k+1]*(1-dv)+heights[k+422]*dv))*.5-cz;
   const dep=range-d*ct-z*st;
   if(dep<180)continue;
   const yPix=Math.max(0,Math.round(ratio*(Y+focal*(d*st-z*ct)/dep)));
   if(yPix>top)continue;
   const tu=u*4,tv=v*4,bx=tu%1,by=tv%1,o=((tu|0)+(tv|0)*1681)*4;
   const lum=(1-bx)*(tex[o]*(1-by)+tex[o+6724]*by)+bx*(tex[o+4]*(1-by)+tex[o+6728]*by);
   if(top===h-1&&yPix<h-12)top=yPix;
   for(let j=yPix;j<=top;j++){
    const grain=((i*83+j*97+i*j*3)%17-8)*Math.min(1.25,1800/dep);
    const c=lum+(prior-lum)*(j-yPix)/(top-yPix+1)+grain;
    p[j*w+i]=colors[Math.max(0,Math.min(255,Math.round(c)))];
   }
   top=yPix-1;prior=lum;
   if(top<0)break;
  }
 }
 bgctx.putImageData(img,0,0);
}
function flight(a,fast){
 ground(a,fast);
 ctx.drawImage(bg,0,0,W,H);
 const light='#ffffff',black='#121212';
 const t=tracks[a.index];
 const path=(seq,accent)=>{
  let line=[];
  function stroke(){if(line.length>1){lines(line,accent?light:black,accent?6:5);lines(line,accent?red:light,accent?3.6:2.4)}line=[]}
  for(const pt of seq){const p=pov(pt);if(!p)stroke();else line.push(p)}
  stroke();
 };
 path(t.points,false);
 path([...t.points.slice(0,a.j),a.pos],true);
 const B=pov(a.pos);
 visibleMarkers=[];
 for(let m of markers){
  if(m.drive!==a.index)continue;
  const pt=pov(m.p);if(!pt||pt[1]<50||pt[1]>H||Math.hypot(pt[0]-B[0],pt[1]-B[1])<24)continue;
  dot(pt,4,m.s<s?red:light,black);
  visibleMarkers.push({s:m.s,p:pt});
 }
 const L=pov(home);
 if(L&&L[0]>36&&L[0]<W-36&&L[1]>63&&L[1]<H-24&&a.gap>240){
  dot(L,5,black,light,2);caption('LANDER',L[0],L[1]-16,black,light,11)
 }
 dot(B,7.5,red,light,2.3);
 lines([B,[B[0],B[1]-35]],light,1.5);
 caption(a.station?'STOP '+a.station.no:'DRIVE '+(a.index+1),B[0],B[1]-44,black,light,12);
 caption((a.gap/1000).toFixed(1)+' KM TO LANDER',70,H-20,black,light,12);
 const nx=W-24,ny=H-23;
 ctx.save();ctx.translate(nx,ny);ctx.rotate(az);
 lines([[0,8],[0,-8]],light,1.5);lines([[-3,-4],[0,-9],[3,-4]],light,1.5);ctx.restore();
 ctx.font='12px "Ioskeley Mono",monospace';ctx.fillStyle=light;ctx.textAlign='center';ctx.fillText('N',nx+sin(az)*16,ny-cos(az)*16);
}

function paint(fast=false){
 const a=locate();setUI(a);if(!ready)return;
 ctx.setTransform(D,0,0,D,0,0);ctx.clearRect(0,0,W,H);
 ctx.lineCap='round';ctx.lineJoin='round';
 if(flying){flight(a,fast||playing);return}
 ctx.drawImage(bg,0,0,W,H);
 const dark='#131313',white='#ffffff';
 for(let pass=0;pass<2;pass++)for(let j=0;j<3;j++){
  const t=tracks[j];
  const points=t.points.map(p=>project(...p));
  if(pass===0)lines(points,'rgba(12,12,12,.82)',small?3.4:5.2);
  else lines(points,white,small?1.5:2.5);
 }
 for(let j=0;j<=a.index;j++){
  const path=tracks[j].points;
  const visible=j===a.index?[...path.slice(0,a.j),a.pos]:path;
  const points=visible.map(p=>project(...p));
  lines(points,'rgba(250,247,239,.87)',small?3.4:5.2);
  lines(points,red,small?2.2:3.4);
 }
 const A=project(...home),B=project(...a.pos),span=Math.hypot(A[0]-B[0],A[1]-B[1]);
 visibleMarkers=[];
 for(const m of markers){
  const p=project(...m.p);visibleMarkers.push({p,s:m.s});
  if(span>0&&Math.hypot(p[0]-B[0],p[1]-B[1])<8)continue;
  dot(p,small?2.9:4.1,m.s<s?red:white,dark,1.35);
 }
 const lift=flat?0:small?38:Math.min(81,H*.175);
 if(span>(small?79:112)){
  const up=[A[0],A[1]-lift],over=[B[0],B[1]-lift];
  lines([A,up],dark,2.4);lines([A,up],white,1);
  lines([B,over],dark,2.4);lines([B,over],white,1);
  lines([up,over],dark,2.6,[4,4]);lines([up,over],white,1.4,[4,4]);
  dot(up,2.4,white,dark,1);dot(over,2.4,white,dark,1);
  caption((a.gap/1000).toFixed(1)+' KM',(up[0]+over[0])/2,(up[1]+over[1])/2-(flat?15:0),dark,white,small?12:14);
 }
 const side=B[0]<A[0]?1:-1;
 dot(A,small?4:6,dark,white,2);
 if(a.gap>35)dot(B,small?5.5:7.5,red,white,2);
 if(span>(small?78:98)){
  const sx=side* (small?33:39);
  caption('LANDER',A[0]+sx,A[1]+12,dark,white,small?11:12);
  const label=a.station?'S'+a.station.no:'ROVER';
  caption(label,B[0]-side*(small?26:34),B[1]+12,white,dark,small?11:12);
 }else caption(a.gap<35?'LANDER':(a.gap/1000).toFixed(1)+' KM',(A[0]+B[0])/2,Math.min(A[1],B[1])-19,dark,white);
 // Scale along the plane of the viewing screen, parallel to the ground.
 const x0=5,y0=H-10,kmSpan=sc*2000;
 ctx.fillStyle=ink;ctx.font='12px "Ioskeley Mono",monospace';ctx.textAlign='left';ctx.textBaseline='bottom';
 ctx.fillText('2 KM',x0,y0-6);
 lines([[x0,y0-4],[x0,y0],[x0+kmSpan,y0],[x0+kmSpan,y0-4]],ink,1.4);
 lines([[x0+kmSpan*.5,y0-3],[x0+kmSpan*.5,y0]],ink,1.4);
 const nx=W-24,ny=H-23;
 ctx.save();ctx.translate(nx,ny);ctx.rotate(Math.atan2(sa,ca*st));
 lines([[0,9],[0,-8]],ink,1.4);lines([[-3,-4],[0,-9],[3,-4]],ink,1.4);ctx.restore();
 ctx.textAlign='center';ctx.textBaseline='middle';
 const ang=Math.atan2(sa,ca*st);ctx.fillText('N',nx+sin(ang)*17,ny-cos(ang)*17);
}
function redraw(fast=false){if(!ready)return;if(!flying)raster(fast);paint(fast)}
function size(){
 root.classList.toggle('tile',getComputedStyle(document.querySelector('.cd-head')).display==='none');
 const box=canvas.getBoundingClientRect();if(!box.width||!box.height)return;W=box.width;H=box.height;small=W<610;
 D=Math.max(1.7,Math.min(3,devicePixelRatio||1));
 canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);
 palette();redraw();
}
function stop(){
 playing=false;cancelAnimationFrame(playId);run.setAttribute('aria-label','Play all three drives');
 q('.go').hidden=false;q('.pause').hidden=true;q('.detail').setAttribute('aria-live','polite');
}
function jump(v){if(!ready)return;stop();s=clamp(v,0,total);paint();remember()}
function play(){
 if(!ready)return;
 if(playing){stop();paint();remember();return}
 if(s===total||s===10754&&!flying)s=0;
 playing=true;q('.go').hidden=true;q('.pause').hidden=false;run.setAttribute('aria-label','Pause drive');
 q('.detail').setAttribute('aria-live','off');let last=performance.now(),resume=last;
 function tick(t){
  if(!playing)return;
  if(t>=resume){
   let limit=steps.find(v=>v>s)??total;
   s=Math.min(limit,s+Math.min(72,t-last)*1.02);
   if(s===limit)resume=t+1150;
   paint();
  }
  last=t;
  if(s===total){stop();paint();remember()}else playId=requestAnimationFrame(tick);
 }
 playId=requestAnimationFrame(tick);
}
run.onclick=play;
slider.oninput=()=>{stop();s=+slider.value;const near=steps.find(v=>Math.abs(s-v)<(small?190:105));if(near!==undefined&&slider.matches(':active'))s=near;paint(true)};
slider.onchange=()=>{paint();remember()};
prev.onclick=()=>jump([...steps].reverse().find(n=>n<s-1)??0);
next.onclick=()=>jump(steps.find(n=>n>s+1)??total);
function cameraMove(top){
 flying=false;flat=top;const to=top?0:.31,zoom=top?PI/2:.57,from=az,initial=tilt,t0=performance.now();
 cancelAnimationFrame(camera);
 function view(t){
  const f=reduce.matches?1:clamp((t-t0)/550,0,1),e=f*f*(3-2*f);
  az=mix(from,to,e);tilt=mix(initial,zoom,e);redraw(f<1);
  if(f<1)camera=requestAnimationFrame(view);else remember();
 }
 camera=requestAnimationFrame(view);
}
relief.onclick=()=>cameraMove(false);plan.onclick=()=>cameraMove(true);follow.onclick=()=>{cancelAnimationFrame(camera);flat=false;flying=true;az=.31;tilt=.57;redraw();remember()};
canvas.onpointerdown=e=>{if(!ready)return;cancelAnimationFrame(camera);canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,a:az,moved:false}};
canvas.onpointermove=e=>{
 if(!drag||flat)return;
 const dx=e.clientX-drag.x;if(Math.abs(dx)<4&&!drag.moved)return;
 drag.moved=true;az=drag.a+dx/W*PI*1.8;
 if(!orbit)orbit=requestAnimationFrame(()=>{orbit=null;redraw(true)});
};
function end(e){
 if(!drag)return;cancelAnimationFrame(orbit);orbit=null;
 if(!drag.moved&&e.type==='pointerup'){
  const box=canvas.getBoundingClientRect(),x=e.clientX-box.left,y=e.clientY-box.top;
  let closest=22,at;
  for(const m of visibleMarkers){const dist=Math.hypot(x-m.p[0],y-m.p[1]);if(dist<closest){at=m.s;closest=dist}}
  if(at===undefined&&!flying&&y>42){
    let best=Infinity;
    for(const k of tracks)k.points.forEach((p,i)=>{const [u,v]=project(...p),dist=Math.hypot(u-x,v-y);if(dist<best){at=k.distances[i];best=dist}});
  }
  if(at!==undefined)jump(at);
 }else{redraw();remember()}
 drag=null;
}
canvas.onpointerup=end;canvas.onpointercancel=end;
document.addEventListener('cd-theme',()=>{palette();paint()});
canvas.onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowDown')next.click();
 else if(e.key==='ArrowLeft'||e.key==='ArrowUp')prev.click();
 else if(e.key===' ')play();
 else if(e.key==='Escape'||e.key==='Home'){
  stop();cancelAnimationFrame(camera);s=10754;az=.31;tilt=.57;flying=flat=false;redraw();CD.state.set({m:null,view:null,angle:null});
 }else return;
 e.preventDefault();
};
// Freeze the same metre for both the header and phone share sheets.
document.querySelectorAll('[data-open="cd-share"]').forEach(button=>{
 button.addEventListener('click',()=>{if(playing)jump(Math.round(s))},true);
});
document.querySelector('[data-view="film"]')?.addEventListener('click',()=>{if(playing){stop();remember()}});
const movie=document.getElementById('cd-film');
if(movie){
 const captions=document.createElement('track');captions.kind='captions';captions.label='English';captions.srclang='en';captions.src='narration.vtt';movie.appendChild(captions);
}
new ResizeObserver(size).observe(canvas);
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function start(){
 await Promise.all([document.fonts.load('400 14px "Ioskeley Mono"'),document.fonts.load('400 24px "Host Grotesk"')]);
 size();setUI(locate());
 const height=new Response(new Blob([bytes(dh)]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
 const shade=createImageBitmap(new Blob([bytes(ds)],{type:'image/webp'}));
 const [arr,im]=await Promise.all([height,shade]);
 elevation=new Int16Array(arr);
 for(let v=0;v<316;v++)for(let u=1;u<421;u++){const i=v*421+u;elevation[i]+=elevation[i-1]}
 const tmp=document.createElement('canvas');tmp.width=1681;tmp.height=1261;const tmpctx=tmp.getContext('2d');tmpctx.drawImage(im,0,0);texture=tmpctx.getImageData(0,0,1681,1261).data;im.close();
 ready=true;q('.message').hidden=true;redraw();
}
let fallback;
const loaded=start().catch(async()=>{
 fallback=new Image();fallback.src='card.png';fallback.alt='A map of Apollo 17’s three drives and the distance back to the lander';
 fallback.style='width:100%;height:100%;object-fit:contain';root.replaceChildren(fallback);await fallback.decode();
});
document.fonts.ready.then(()=>{if(ready)paint()});
CD.exporter={
 ready:()=>loaded,
 readout:()=>[locate().name+' · '+(s/1000).toFixed(1)+' km driven'],
 draw(g,x,y,w,h,u){
   if(fallback){const k=Math.min(w/fallback.width,h/fallback.height);g.drawImage(fallback,x,y,fallback.width*k,fallback.height*k);return}
   const wide=w>h*1.36, a=locate(), c=CD.colors;
   g.save();g.translate(x,y);
   g.fillStyle=c.ink;g.textAlign='left';g.textBaseline='top';
   const label=(t,px,py,z,mono=false,max=w)=>{g.font='400 '+z+'px '+(mono?c.mono:c.sans);g.fillText(t,px,py,max)};
   const z=wide?w*.036:w*.067;
   const lines=wide?['31 km on the Moon.','Never farther than','7.4 km from the','lander.']:['31 km on the Moon.','Never farther than 7.4 km','from the lander.'];
   label('APOLLO 17   /   DEC 1972',0,0,(wide?.013:.026)*w,true);
   const y1=(wide?.034:.064)*w;
   lines.forEach((l,i)=>label(l,0,y1+i*1.06*z,z,false,wide?w*.36:w));
   const left=wide?w*.38:0,top=wide?0:y1+z*3.18,aw=w-left,ah=h-top;
   const shape=wide?1.5:1.24,tw=Math.min(aw,ah*shape),th=tw/shape;
   
   W=wide?645:525;H=W/shape;D=2.6;small=!wide;canvas.width=Math.round(W*D);canvas.height=Math.round(H*D);redraw();
   g.drawImage(canvas,left+(aw-tw)/2,top+(ah-th)/2,tw,th);
   size();
   if(wide){label(a.name,0,h-z*1.5,w*.021,false,w*.36);label((s/1000).toFixed(1)+' km driven',0,h-z*.78,w*.016,true)}
   else label(a.name+'   /   '+(s/1000).toFixed(1)+' km driven',0,h-w*.034,w*.028,true,w);
   g.restore();
 }
};
})();
