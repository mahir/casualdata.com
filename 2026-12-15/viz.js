(()=>{
'use strict'
const $=id=>document.getElementById(id)
const num=x=>x.toLocaleString('en-US'),hour=h=>(h%12||12)+(h<12?' AM':' PM')
const months='January February March April May June July August September October November December'.split(' '),short=m=>m<0?'All 2025':months[m].slice(0,3)+' 2025'
const dup=new Set(city.filter(z=>city.filter(o=>o.name===z.name).length>1).map(z=>z.name))
const nameOf=z=>z.name+(dup.has(z.name)?' · '+z.id:'')
const exact=a=>a.length>1?Math.floor(a[1]/60)+'m '+String(a[1]%60).replace(/^([0-9])(?=\.|$)/,'0$1')+'s':'—'
const sorted=city.slice().sort((a,b)=>a.b.localeCompare(b.b)||a.name.localeCompare(b.name)||a.id-b.id)
let zone=byId[181], h=16, m=-1, playing=0, sort='time', order=1
const record=(z,H=h,M=m)=>(M<0?z.h:z.m[M])[H]
const qualified=z=>!$('matched').checked||pool.has(z.id)
const shown=z=>qualified(z)&&record(z)[0]>=20
const tick=h=>hour(h).replace('M','')
let opt
for(const z of sorted){
 if(!opt||opt.label!==z.b){opt=document.createElement('optgroup');opt.label=z.b;$('zone').append(opt)}
 opt.append(new Option(nameOf(z),z.id))
}
months.forEach((month,i)=>$('month').append(new Option(month,i)))
const ctx=$('map').getContext('2d',{alpha:false}),dayHash=hatch(ctx),nightHash=stripes(ctx)
const car=$('car').querySelector('canvas')
Cabs.car(car.getContext('2d'),75,34,149,true)
let zoom=1,mx=500,my=500,drag=null,ignore=false
function view(){
 const s=$('map').width/1045*zoom
 return [s,$('map').width/2-mx*s,$('map').height/2-my*s]
}
function focus(z){[mx,my]=zoom>1?MAP[z.id].c:[500,500]}
function scaleBy(amount){
 zoom=Math.max(1,Math.min(8,zoom*amount))
 focus(zone)
 draw()
}
function draw(){
 const night=dark(),INK=night?'#edebe6':'#151515',PAPER=night?'#0e0e0e':'#fff'
 const size=$('map').clientWidth,ratio=Math.max(2,Math.min(3,window.devicePixelRatio||1))
 if(!size)return
 if($('map').width!==Math.round(size*ratio))$('map').width=$('map').height=Math.round(size*ratio)
 const [s,x,y]=view(),k=$('map').width/size
 ctx.setTransform(k,0,0,k,0,0);ctx.fillStyle=PAPER;ctx.fillRect(0,0,size,size)
 ctx.save()
 ctx.setTransform(s,0,0,s,x,y)
 const hash=night?nightHash:dayHash;hash.setTransform(new DOMMatrix().scale(k*.55/s))
 paintCity(ctx,z=>!shown(z)?hash:record(z)[1]<=3600?GOLD:PAPER,s/k*1.93,night?'#999':'#383838');if(night){ctx.fillStyle=INK;ctx.fill(P.get(132),'evenodd')}
 ctx.strokeStyle=INK;ctx.lineWidth=k*1.75/s;ctx.stroke(P.get(zone.id))
 ctx.restore()
 const pos=id=>[(MAP[id].c[0]*s+x)/k,(MAP[id].c[1]*s+y)/k]
 const [jx,jy]=pos(132),[ox,oy]=pos(zone.id)
 function dot(x,y,r){
  ctx.fillStyle=PAPER;ctx.beginPath();ctx.arc(x,y,r+1.8,0,Math.PI*2);ctx.fill()
  ctx.fillStyle=INK;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 function line(x,y,u,v){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
  ctx.strokeStyle=PAPER;ctx.lineWidth=3.2;ctx.stroke()
  ctx.strokeStyle=INK;ctx.lineWidth=1.15;ctx.stroke()
 }
 function label(str,x,y,sz,w=600,anchor='left'){
  ctx.font=w+' '+sz+'px "Host Grotesk", Arial';ctx.textAlign=anchor;ctx.textBaseline='middle'
  ctx.strokeStyle=PAPER;ctx.lineJoin='round';ctx.lineWidth=4;ctx.strokeText(str,x,y)
  ctx.fillStyle=INK;ctx.fillText(str,x,y)
 }
 const fs=Math.max(13,Math.round(size*.032))
 if(zoom===1){
  line(jx,jy,jx,size*.815)
  label('JFK',jx,size*.852,fs,660,'center')
  const tx=0,ty=size*.355, lines=[]
  let str=''
  ctx.font='615 '+fs+'px "Host Grotesk", Arial'
  for(const w of nameOf(zone).replaceAll('/','/ ').split(' ')){
   if(str&&ctx.measureText(str+' '+w).width>size*.315){lines.push(str);str=w}
   else str=(str+' '+w).trim()
  }
  lines.push(str)
  const tt=shown(zone)?exact(record(zone)):'<20 rides'
  const lx=tx+Math.max(...lines.concat(tt).map(w=>ctx.measureText(w).width))+8
  const ly=ty+fs*.57*lines.length
  line(Math.min(lx,ox<lx?size*.14:lx),ox<lx?ty+(lines.length+1)*fs*1.17:ly,ox,oy)
  lines.forEach((w,i)=>label(w,tx,ty+i*fs*1.15,fs,615))
  label(tt,tx,ty+lines.length*fs*1.15,fs,470)
 }else if(jx>15&&jy>20&&jx<size-15&&jy<size)label('JFK',jx,jy-21,fs,660,'center')
 // At street scale direct labels stand in the polygons, ordered by room for type.
 if(zoom>1){
  const fs=Math.round(Math.min(16,Math.max(12,size/38))),used=[]
  const cap=(x,y,dx,dy)=>used.push([x-dx,y-dy,x+dx,y+dy])
  const clear=(x,y,a,b)=>used.every(([l,t,r,d])=>x+a<l||x-a>r||y+b<t||y-b>d)
  cap(jx,jy-10,20,24)
  cap(size/2,21,110,22);cap(size-68,size-24,87,30)
  const lab=city.map(z=>{const [a,b]=pos(z.id);return [z,a,b]})
   .filter(([z,a,b])=>shown(z)&&a>14&&b>13&&a<size-14&&b<size-13)
  const sec=z=>record(z)[1],minute=z=>sec(z)>3600&&sec(z)<3630?'>60':Math.round(sec(z)/60).toString()
  // Honor the selected origin first. Prefer wider polygons over tiny inlets.
  function area(z){
   return MAP[z.id].p.reduce((p,r)=>p+Math.abs(r.reduce((a,[x,y],i)=>{const [vx,vy]=r[(i+1)%r.length];return a+x*vy-vx*y},0)),0)
  }
  const candidates=lab.map(([z,a,b])=>[z,a,b,area(z)]).sort((a,b)=>b[3]-a[3])
  cap(ox,oy,10,10)
  if(ox>22&&ox<size-22&&oy>40&&oy<size-15){
   const str=shown(zone)?minute(zone):'—'
   ctx.font='620 '+fs+'px "Host Grotesk", Arial'
   const w=ctx.measureText(str).width+14
   ctx.fillStyle=INK;ctx.beginPath();ctx.roundRect(ox-w/2,oy-fs-17,w,fs+6,3);ctx.fill()
   ctx.fillStyle=PAPER;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(str,ox,oy-fs*.5-14)
   cap(ox,oy-fs*.5-14,w/2+3,fs*.7+3)
  }
  for(const [z,a,b] of candidates){
   if(z===zone)continue
   const str=minute(z),width=(str.length===3?1.03:.76)*fs
   if(!clear(a,b,width,fs*.69))continue
   label(str,a,b,fs,610,'center');cap(a,b,width,fs*.69)
  }
 }
 dot(jx,jy,Math.max(3.2,fs*.2))
 dot(ox,oy,Math.max(4,fs*.28))
 $('fit').hidden=$('minus').hidden=zoom===1
 $('units').hidden=zoom===1
 $('units').textContent=hour(h)+' · Median minutes'
 $('zoomTip').hidden=zoom!==1
 $('plus').disabled=zoom===8
 $('mapBox').classList.toggle('zoomed',zoom!==1)
}
function hit(e){
 const r=$('map').getBoundingClientRect(),[s,x,y]=view(),k=$('map').width/r.width
 const ax=((e.clientX-r.left)*k-x)/s,ay=((e.clientY-r.top)*k-y)/s
 ctx.save();ctx.resetTransform()
 const z=city.find(z=>ctx.isPointInPath(P.get(z.id),ax,ay,'evenodd'))
 ctx.restore()
 return z
}
const hide=()=>$('tip').hidden=true
$('map').addEventListener('pointerleave',hide)
$('map').onpointerdown=e=>{
 ignore=false;hide()
 if(zoom>1){$('map').setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,mx,my]}
}
$('map').onpointermove=e=>{
 if(drag){
  const dx=drag[0]-e.clientX,dy=drag[1]-e.clientY,mag=1045/($('map').clientWidth*zoom)
  if(Math.hypot(dx,dy)>4)ignore=true
  if(ignore){mx=Math.max(0,Math.min(1000,drag[2]+dx*mag));my=Math.max(0,Math.min(1000,drag[3]+dy*mag));draw()}
  return
 }
 if(e.pointerType!=='mouse')return
 const z=hit(e)
 if(!z)return hide()
 const tip=$('tip'),r=$('map').getBoundingClientRect()
 tip.textContent=nameOf(z)+' · '+(!qualified(z)?'Outside the 232':shown(z)?exact(record(z)):num(record(z)[0])+' rides')
 tip.hidden=false
 tip.style.left=Math.max(0,Math.min(e.clientX-r.left+10,r.width-tip.offsetWidth))+'px'
 tip.style.top=Math.max(0,e.clientY-r.top-tip.offsetHeight-13)+'px'
}
$('map').onpointerup=$('map').onpointercancel=()=>{drag=null}
$('map').onclick=e=>{if(ignore)return;const z=hit(e);if(z)choose(z)}
$('plus').onclick=()=>scaleBy(2);$('minus').onclick=()=>scaleBy(.5);$('fit').onclick=()=>scaleBy(0)
function pressed(el,p){el.setAttribute('aria-pressed',String(p))}
function initChart(id,n){
 for(let i=0;i<n;i++){
  const el=document.createElement('button')
  el.innerHTML='<span class="bar"></span><em></em>'
  el.querySelector('em').textContent=n===12?months[i].slice(0,3):i%4?'':hour(i)
  el.onclick=()=>n===12?setMonth(i):setHour(i)
  $(id).append(el)
 }
}
initChart('hourBars',24);initChart('monthBars',12)
function chart(id,a,chosen,caption){
 a.forEach((r,i)=>{
  const el=$(id).children[i]
  const title=caption(i)+' · '+(r.length>1?exact(r)+' · ':'')+num(r[0])+(r[0]===1?' ride':' rides')
  el.classList.toggle('missing',r.length<2)
  el.firstChild.style.height=r.length>1?(r[1]/60)+'%':''
  el.title=title;el.setAttribute('aria-label',title);pressed(el,i===chosen)
 })
}
function update(){
 syncPin()
 hide()
 $('exception').hidden=true
 const count=city.filter(shown)
 const ok=count.filter(z=>record(z)[1]<=3600)
 $('counter').innerHTML=ok.length+' <i>of '+count.length+'</i>'
 $('date').textContent=short(m)
 $('zoomTip').hidden=zoom!==1
 $('period').textContent=hour(h)+' pickups'
 $('which').textContent='Median · '+hour(h)+' · '+short(m)
 $('borough').textContent=zone.b+' / '+zone.id
 $('pickup').textContent=zone.name.replaceAll('/','/\u200b')
 $('zone').value=zone.id;$('month').value=m
 const r=record(zone),n=r[0]
 const eligible=r.length>1&&qualified(zone)
 $('duration').innerHTML=eligible?Math.floor(r[1]/60)+'<i> min </i>'+(r[1]%60)+'<i> sec</i>':'—'
 $('sample').textContent=!qualified(zone)?'This zone is outside the 232. Uncheck the filter to include it.':eligible?num(r[3])+' of '+num(n)+' rides took an hour or less.':(n===0?'No rides':n===1?'Only 1 ride':'Only '+n+' rides')+' in this hour. We need at least 20 to show a median.'
 $('current').textContent=hour(h)
 $('scrubber').value=h;$('scrubber').setAttribute('aria-valuetext',hour(h))
 $('monthHeading').textContent='By month at '+hour(h)
 pressed($('am'),h===4);pressed($('pm'),h===16)
 $('year').disabled=m===-1
 chart('hourBars',m<0?zone.h:zone.m[m],h,hour)
 chart('monthBars',zone.m.map(arr=>arr[h]),m,i=>months[i])
 $('car').style.left=(h+.5)*100/24+'%'
 $('car').style.bottom=(eligible?r[1]/60:12)+'%'
 draw()
 if($('all').open)renderRows()
}
function stop(){
 clearInterval(playing);playing=0;pressed($('play'),false)
 $('symbol').setAttribute('d','M3 1L15 8 3 15Z');$('playText').textContent='Play day'
}
function choose(z){
 stop();zone=z
 if(!pool.has(z.id))$('matched').checked=false
 focus(zone);update()
}
function setMonth(i){stop();m=i;update()}
function setHour(i){stop();h=i;update()}
$('matched').onchange=()=>{
 if(!qualified(zone)){$('matched').checked=false;$('exception').hidden=false;return}
 stop();update()
}
$('month').onchange=e=>setMonth(+e.target.value)
$('zone').onchange=e=>choose(byId[e.target.value])
$('scrubber').oninput=e=>setHour(+e.target.value)
$('year').onclick=()=>setMonth(-1)
$('am').onclick=()=>setHour(4);$('pm').onclick=()=>setHour(16)
$('play').onclick=()=>{
 if(playing)return stop()
 h=0;update();pressed($('play'),true)
 $('symbol').setAttribute('d','M2 1H6V15H2Z M10 1H14V15H10Z');$('playText').textContent='Pause'
 playing=setInterval(()=>{h++;update();if(h===23)stop()},800)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
$('listLink').onclick=()=>{$('all').open=true;stop();renderRows()}
$('all').ontoggle=()=>{if($('all').open){stop();renderRows()}}
$('search').oninput=renderRows
const keys=[...document.querySelectorAll('th button')]
for(const key of keys)key.onclick=()=>{
 order=key.dataset.sort===sort?-order:1
 sort=key.dataset.sort;renderRows()
}
function renderRows(){
 const query=$('search').value.toLowerCase().trim()
 $('tableDate').textContent=hour(h)+' pickups · '+short(m)+' · All origins, including those outside the 232 matched zones. A dash means fewer than 20 rides.'
 const list=city.filter(z=>(z.b+' '+z.name+' '+z.id).toLowerCase().includes(query))
 const diff=(a,b)=>a.name.localeCompare(b.name)||a.id-b.id
 list.sort((a,b)=>{
  const A=record(a),B=record(b)
  if(sort==='time'&&A.length!==B.length)return B.length-A.length
  return order*(sort==='time'?(A[1]||0)-(B[1]||0):sort==='rides'?B[0]-A[0]:diff(a,b))||diff(a,b)
 })
 for(const key of keys){
  const active=key.dataset.sort===sort,up=key.dataset.sort==='rides'?order===-1:order===1
  key.parentElement.setAttribute('aria-sort',active?up?'ascending':'descending':'none')
  key.textContent=key.textContent.replace(/ [↑↓]$/,'')+(active?(up?' ↑':' ↓'):'')
 }
 const frag=document.createDocumentFragment()
 for(const z of list){
  const r=record(z),row=document.createElement('tr')
  row.innerHTML='<td><button></button><small></small></td><td></td><td></td>'
  const b=row.querySelector('button')
  b.textContent=z.name;b.onclick=()=>{choose(z);$('cityMap').scrollIntoView({block:'start'});$('zone').focus({preventScroll:true})}
  row.querySelector('small').textContent=z.b+' / '+z.id
  row.cells[1].textContent=exact(r)
  row.cells[2].textContent=num(r[0]);row.classList.toggle('current',zone.id===z.id)
  frag.append(row)
 }
 $('rows').replaceChildren(frag);$('empty').hidden=!!list.length
}
const fonts=Promise.all([
 document.fonts.load('450 16px "Host Grotesk"'),
 document.fonts.load('600 32px "Host Grotesk"'),
 document.fonts.load('400 12px "Ioskeley Mono"')
]).then(()=>document.fonts.ready)
initPin();update()
fonts.then(draw)
new ResizeObserver(draw).observe($('mapBox'))

const track=document.createElement('track'),film=$('cd-film');
Object.assign(track,{kind:'captions',label:'English',srclang:'en',src:'narration.vtt?v=at-eight'});
function position(){
 const wide=film.dataset.cut==='wide';
 for(const cue of Array.from(track.track.cues||[])){cue.position=wide?23:50;cue.size=wide?44:100;cue.line=wide?-1:0}
}
track.addEventListener('load',position);film.addEventListener('loadedmetadata',position);film.append(track);
function dark(){return document.documentElement.dataset.theme==='dark'}
function stripes(g){
 const c=document.createElement('canvas');c.width=c.height=14
 const a=c.getContext('2d');a.fillStyle='#111';a.fillRect(0,0,14,14);a.strokeStyle='#aaa';a.lineWidth=1.7
 for(let i=-14;i<15;i+=14){a.beginPath();a.moveTo(i,14);a.lineTo(i+14,0);a.stroke()}
 return g.createPattern(c,'repeat')
}
function initPin(){
 const p=new URLSearchParams(location.search)
 if(p.has('origin')&&byId[p.get('origin')])zone=byId[p.get('origin')]
 if(/^([01]?\d|2[0-3])$/.test(p.get('hour')))h=+p.get('hour')
 if(/^(1[012]|[1-9])$/.test(p.get('month')))m=p.get('month')-1
 $('matched').checked=pool.has(zone.id)&&!p.has('all')
}
function syncPin(){
 const u=new URL(location.href),p=u.searchParams
 const put=(key,value)=>value===null?p.delete(key):p.set(key,value)
 put('origin',zone.id===181?null:zone.id);put('hour',h===16?null:h)
 put('month',m===-1?null:m+1);put('all',$('matched').checked?null:1)
 // Rapid slider movement can exceed WebKit’s History API write limit.
 clearTimeout(syncPin.pending)
 if(u.href!==location.href)syncPin.pending=setTimeout(()=>{
  const latest=new URL(location.href)
  for(const key of ['origin','hour','month','all']){
   if(p.has(key))latest.searchParams.set(key,p.get(key))
   else latest.searchParams.delete(key)
  }
  try{history.replaceState(null,'',latest)}catch{/* Navigation is optional. Keep the map responsive. */}
 },150)
 const r=record(zone)
 $('cd-live').textContent=nameOf(zone)+' · '+hour(h)+' · '+short(m)+' · '+(shown(zone)?exact(r):'No median shown')
}
$('map').onkeydown=e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();setHour((h+(e.key==='ArrowRight'?1:23))%24)}
 if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();choose(sorted[(sorted.indexOf(zone)+(e.key==='ArrowUp'?260:1))%261])}
 if(e.key==='Escape'){scaleBy(.01);choose(byId[181]);setMonth(-1);setHour(16)}
}
const pairs=MILES.pairs
const stamp=(s,short=false)=>{
 const a=Math.floor(s/3600)%24,b=Math.floor(s/60)%60
 return (a%12||12)+':'+String(b).padStart(2,'0')+(short?'':':'+String(s%60).padStart(2,'0'))+(a<12?' AM':' PM')
}
const fullDate=p=>months[Number(p.d.slice(5,7))-1].slice(0,3)+' '+Number(p.d.slice(8))
const endPair=pairs.findIndex(p=>p.d==='2025-05-21'&&p.short[0]===25748)
pairs.forEach((p,i)=>$('rides').append(new Option((i+1)+' · '+fullDate(p)+' · '+stamp(Math.min(p.short[0],p.long[0]),true),i)))
let ride,from,to,arrived,frame=0
function pause(){cancelAnimationFrame(frame);frame=0;$('run').textContent='Replay'}
function choosePair(i){
 pause()
 ride=pairs[i];const {long:l,short:s}=ride
 from=Math.min(l[0],s[0]);to=Math.max(l[1],s[1]);arrived=Math.min(l[1],s[1])
 pressed($('hero'),i===MILES.hero);pressed($('twist'),i===endPair)
 $('rides').value=i;$('pairNum').textContent=(i+1)+' of '+pairs.length
 $('raceDate').textContent=fullDate(ride)+', 2025'
 Object.assign($('seek'),{min:from,max:to,value:arrived})
 $('timeline').setAttribute('aria-label',[s,l].map(a=>a[2].toFixed(1)+' miles, pickup '+stamp(a[0])+', drop-off '+stamp(a[1])).join('. '))
 timeline()
}
function timeline(){
 const c=$('timeline'),w=c.clientWidth
 if(!w||!ride)return
 const step=Math.round(Math.min(142,Math.max(102,w*.235))),h=2*step
 const t=+$('seek').value
 $('clock').textContent=stamp(t);$('seek').setAttribute('aria-valuetext',stamp(t))
 const k=Math.max(2,devicePixelRatio||1)
 if(c.width!==Math.round(w*k)||c.height!==Math.round(h*k)){c.width=w*k;c.height=h*k}
 const g=c.getContext('2d');g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,h)
 const ink=dark()?'#edebe6':INK,rule=dark()?'#605e5a':'#c8c7c2'
 const carWidth=Math.min(62,Math.max(38,w*.102)),margin=carWidth/2+1
 const X=s=>margin+(w-margin*2)*(s-from)/(to-from)
 const txt=(v,x,y,sz,weight=450,align='left')=>{
  g.fillStyle=ink;g.font=weight+' '+sz+'px "Host Grotesk", Arial';g.textAlign=align;g.fillText(v,x,y)
 }
 const stroke=(x,y,a,b,color,l)=>{g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.lineWidth=l;g.strokeStyle=color;g.stroke()}
 const {short:s,long:l}=ride
 g.setLineDash([3,4]);stroke(X(t),step*.37,X(t),step*1.72,rule,1);g.setLineDash([])
 ;[s,l].forEach((a,i)=>{
  const y=step*(i+.55),arr=t>=a[1],active=t>=a[0],x=X(Math.min(a[1],Math.max(t,a[0]))),a0=X(a[0]),a1=X(a[1])
  txt(a[2].toFixed(2)+' miles',0,y-.31*step,step*.2,590)
  txt(arr?'At JFK':active?'In the car':'Waiting',w,y-.31*step,step*.155,490,'right')
  stroke(a0,y,a1,y,rule,1.6)
  stroke(a0,y-6,a0,y+6,ink,1.25);stroke(a1,y-6,a1,y+6,ink,1.25)
  stroke(a0,y,x,y,ink,2)
  Cabs.car(g,x,y,carWidth,active&&a[1]===arrived)
  const sz=Math.min(step*.144,w/21)
  txt(stamp(a[0]),0,y+step*.31,sz)
  txt(stamp(a[1]),w,y+step*.31,sz,arr?650:450,'right')
 })
 const delta=to-arrived
 const gap=(delta>=60?Math.floor(delta/60)+' min ':'')+delta%60+' sec'
 const msg=t<arrived?(s[0]===l[0]?'They left in the same second.':'The '+(s[0]<l[0]?'shorter':'longer')+' ride had a '+Math.abs(s[0]-l[0])+'-second head start.'):
 'The '+(s[1]<l[1]?'shorter':'longer')+' ride reached JFK '+gap+' earlier.'
 if($('winner').textContent!==msg)$('winner').textContent=msg
}
$('run').onclick=()=>{
 if(frame)return pause()
 stop()
 const start=performance.now()
 const next=now=>{
  const amount=Math.min(1,Math.max(0,(now-start)/7500))
  $('seek').value=Math.round(from+(arrived-from)*amount);timeline()
  if(amount===1)return pause()
  frame=requestAnimationFrame(next)
 }
 frame=requestAnimationFrame(next);$('run').textContent='Pause'
}
$('seek').oninput=()=>{pause();timeline()}
$('freeze').onclick=()=>{pause();$('seek').value=arrived;timeline()}
$('hero').onclick=()=>choosePair(MILES.hero)
$('twist').onclick=()=>choosePair(endPair)
$('rides').onchange=e=>choosePair(+e.target.value)
choosePair(MILES.hero)
new ResizeObserver(timeline).observe($('runs'))
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
film.addEventListener('play',()=>{pause();stop()})
$('stage').addEventListener('cd:chart',()=>{draw();timeline()})
function compare(g,x,y,w,h,tile=false){
 g.save();g.translate(x,y)
 const night=dark(),ink=night?'#edebe6':INK
 const tall=h>w,unit=Math.min(w/(tall?500:1000),h/(tall?1200:600)),ww=w/unit,hh=h/unit
 g.scale(unit,unit)
 const text=(a,b,c,size,wt=550)=>{
  g.fillStyle=ink;g.font=wt+' '+size+'px "Host Grotesk", Arial';g.textAlign='center';g.fillText(a,b,c)
 }
 if(!tile)text('An hour to JFK',ww/2,hh/2-(tall?530:246),tall?52:60)
 ;[4,16].forEach((hr,i)=>{
  const dx=tall?ww/2:ww/2+(i-.5)*510,dy=tall?hh/2+(i-.5)*523+18:hh/2+2
  const z=tile?.478:.404
  g.save();g.translate(dx-z*500,dy-z*500);g.scale(z,z)
  const excluded=night?stripes(g):hatch(g);excluded.setTransform(new DOMMatrix().scale(.54/z))
  paintCity(g,o=>!pool.has(o.id)?excluded:o.h[hr][1]<=3600?GOLD:night?'#161616':PAPER,z*1.1,night?'#999':'#454545')
  if(night){g.fillStyle=ink;g.fill(P.get(132),'evenodd')}
  g.restore()
  text(hour(hr),dx-150,dy-145,46,625)
  text(pair.filter(o=>o.h[hr][1]<=3600).length+' of 232',dx,dy+(tile?289:246),tile?54:42)
 })
 if(!tile)text('Zones with a median ride of 60 minutes or less',ww/2,hh/2+(tall?589:297),tall?21:27,460)
 g.restore()
}
CD.exporter={ready:()=>fonts,readout:()=>[$('cd-live').textContent],draw:(g,x,y,w,h)=>compare(g,x,y,w,h)}
function resizeTile(){
 const stage=$('stage'),c=$('tile'),thumb=getComputedStyle(stage).position==='fixed'
 stage.classList.toggle('tile',thumb)
 if(!thumb)return
 const k=devicePixelRatio,w=stage.clientWidth,h=stage.clientHeight
 c.width=w*k;c.height=h*k
 const g=c.getContext('2d');g.scale(k,k);compare(g,0,0,w,h,true)
}
new ResizeObserver(resizeTile).observe($('stage'))
function redraw(){draw();timeline();resizeTile()}
fonts.then(redraw)
document.addEventListener('cd-theme',redraw)
$('last').onclick=()=>{choosePair(endPair);$('runs').scrollIntoView({block:'center'});$('twist').focus({preventScroll:true})}

})();
