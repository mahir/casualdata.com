(() => {
'use strict';
const $=id=>document.getElementById(id), cv=$('lot'), shell=$('airport'), g=cv.getContext('2d');
const {car,count,rides,hour}=Cabs, C=CD.colors, gold='#ffca37', faint='#b7c4d0', chalk='#fbfaf5';
const hours=Object.keys(DATA).map(Number), q=new URLSearchParams(location.search);
const clamp=(v,l,r)=>Math.max(l,Math.min(v,r)), percent=(k,n)=>Math.round(k/n*100)+'%';
const fonts=Promise.all([document.fonts.load('550 22px '+C.sans),document.fonts.load('14px '+C.mono)]);
const name=(h,t)=>hour(h)+' · '+count(h,t)+' of '+rides(h).length;
const params=['a','b','minutes','ride','hours'];
let a=hours.includes(+q.get('a'))?+q.get('a'):4,b=hours.includes(+q.get('b'))?+q.get('b'):16;
let time=clamp(parseInt(q.get('minutes'))||60,15,150),overview=q.get('hours')==='all';
let focus=null,marks=[],anim=0,elapsed=0,tile=false;
if(!overview&&/^[01]-[0-9]{1,3}$/.test(q.get('ride')||'')){
 const [j,i]=q.get('ride').split('-').map(Number);
 if(i<rides([a,b][j]).length)focus={j,i};
}
for(const id of ['a','b'])for(const h of hours)$(id).add(new Option(hour(h),h));
const track=document.createElement('track'),film=$('cd-film');
Object.assign(track,{kind:'captions',label:'English',srclang:'en',src:'narration.vtt'});
function position(){
 const wide=film.dataset.cut==='wide';
 for(const cue of Array.from(track.track.cues||[])){cue.position=wide?23:50;cue.size=wide?44:100;cue.line=wide?-1:0}
}
track.addEventListener('load',position);film.addEventListener('loadedmetadata',position);film.append(track);
function writeURL(){
 const u=new URL(location.href);
 for(const p of params)u.searchParams.delete(p);
 if(a!==4)u.searchParams.set('a',a);
 if(b!==16)u.searchParams.set('b',b);
 if(time!==60)u.searchParams.set('minutes',time);
 if(overview)u.searchParams.set('hours','all');
 if(focus)u.searchParams.set('ride',focus.j+'-'+focus.i);
 history.replaceState(null,'',u)
}
const meter=document.createElement('div');meter.id='meter';
meter.innerHTML='<img alt=""><div id="ticket"></div>';document.querySelector('.cd-text').append(meter);
const cabs=[false,true].map(on=>{
 const icon=document.createElement('canvas');icon.width=800;icon.height=360;
 car(icon.getContext('2d'),400,180,800,on);return icon.toDataURL()
});
function meterDetail(){
 const ticket=$('ticket'),row=(l,r)=>'<div><span>'+l+'</span><span>'+r+'</span></div>';
 let lit=true;
 if(focus){
  const h=[a,b][focus.j],s=rides(h)[focus.i];
  lit=s<=time*60;
  ticket.innerHTML=row('PICKUP',hour(h)+' HOUR')+row('Trip time',Math.floor(s/60)+'m '+(s%60)+'s')+row('Time limit',time+' min')
 }else{
  const median=h=>{const v=rides(h),n=v.length;return Math.round((v[Math.floor(n/2)]+v[Math.floor((n-1)/2)])/120)};
  ticket.innerHTML=row('PICKUP','MEDIAN RIDE')+[a,b].map(h=>row(hour(h),DATA[h].miles.toFixed(1)+' mi  /  '+median(h)+' min')).join('')
 }
 meter.firstChild.src=cabs[+lit]
}
function say(){
 meterDetail();
 const base=name(a,time)+' and '+name(b,time)+' within '+time+' minutes.';
 let label;
 if(focus){
  const h=[a,b][focus.j],s=rides(h)[focus.i];
  label=hour(h)+' pickup · '+Math.floor(s/60)+' min '+s%60+' sec · '+(s>60*time?'over':'within')+' the limit';
 }else if(overview)label='Choose a row to compare it with '+hour(a)+'.';
 else if(a===4&&b===16&&time===60)label='One 4 AM cab took 60 min 32 sec. Tap any cab to see its time.';
 else if(a===4&&b===16&&time===75)label='Even with 15 extra minutes, fewer than half of the 4 PM rides made it.';
 else label=base;
 $('reading').textContent=label;
 $('cd-live').textContent=overview?hours.map(h=>name(h,time)).join(', '):focus?label:base;
 cv.setAttribute('aria-label','Yellow cabs at JFK within '+time+' minutes. '+(overview?'Up and down arrows select an hour, Enter compares.':base+' Arrow keys explore rides. Escape resets.'));
}
function text(ctx,str,x,y,size,colour=chalk,align='left',mono=false){
 ctx.save();ctx.textBaseline='middle';ctx.textAlign=align;ctx.fillStyle=colour;ctx.font=(mono?'400 ':'560 ')+size+'px '+(mono?C.mono:C.sans);
 ctx.letterSpacing=mono?'0px':-size*.025+'px';ctx.fillText(str,x,y);ctx.restore()
}
function line(ctx,x,y,w,h,col){ctx.fillStyle=col;ctx.fillRect(x,y,w,h)}
function board(ctx,w,h,t,all,live,small=false){
 const pad=clamp(w*.037,10,32),inner=w-pad*2,fs=clamp(Math.min(w/26,h/25),11,20);
 line(ctx,0,0,w,h,C.dark?'#161e27':'#141b23');
 const head=clamp(h*.092,29,54);
 if(live)marks=[];
 const stamp=live&&anim?Math.floor(t)+':'+String(Math.floor(t*60)%60).padStart(2,'0'):Math.floor(t)+' MIN';
 const left=all?'PICKUP':small?'MIDTOWN → JFK':'YELLOW = AT JFK';
 text(ctx,left,pad,head/2,fs,gold,'left',true);
 text(ctx,(small?'IN ':'WITHIN ')+stamp,w-pad,head/2,fs,faint,'right',true);
 line(ctx,pad,head,inner,1,'#45505d');
 if(all){
  const dy=(h-head-pad*.65)/16,sz=Math.min(dy*.71,fs*1.1),lx=pad+sz*4.5,bar=inner-sz*13.4;
  hours.forEach((hr,i)=>{
   const n=rides(hr).length,k=count(hr,t),y=head+dy*(i+.55);
   if(hr===b)line(ctx,pad/3,y-dy*.43,3,dy*.86,'#ff704d');
   text(ctx,hour(hr),pad,y,sz,chalk,'left',true);
   line(ctx,lx,y-dy*.23,bar,dy*.46,'#394552');line(ctx,lx,y-dy*.23,bar*k/n,dy*.46,gold);
   text(ctx,percent(k,n),lx+bar+sz*3,y,sz,chalk,'right',true);
   text(ctx,k+'/'+n,w-pad,y,sz*.92,faint,'right',true);
   if(live)marks.push({x:w/2,y,hour:hr})
  });return
 }
 const n1=rides(a).length,n2=rides(b).length;
 const lh=clamp(h*.106,32,64),free=h-head-2*lh-pad*1.6;
 let cols=4;
 while(cols<54&&(Math.ceil(n1/cols)+Math.ceil(n2/cols))*(inner/cols)*.585>free)cols++;
 const pitch=inner/cols,dy=free/(Math.ceil(n1/cols)+Math.ceil(n2/cols));
 let y=head;
 [a,b].forEach((hr,j)=>{
  const vals=rides(hr),n=vals.length,k=count(hr,t),sz=Math.min(lh*.62,w*.077);
  text(ctx,hour(hr),pad,y+lh*.5,sz);
  text(ctx,k+' / '+n,w-pad-sz*2.8,y+lh*.51,Math.max(11,sz*.53),faint,'right',true);
  text(ctx,percent(k,n),w-pad,y+lh*.5,sz,gold,'right');
  y+=lh;
  vals.forEach((s,i)=>{
   const x=pad+(i%cols+.5)*pitch,yy=y+(Math.floor(i/cols)+.5)*dy;
   car(ctx,x,yy,pitch*.92,i<k);
   if(live)marks.push({x,y:yy,i,j,cols})
  });
  y+=dy*Math.ceil(n/cols)+pad*.75;
  if(j===0)line(ctx,pad,y,inner,1,'#45505d')
 });
 if(live&&focus){
  const point=marks.find(m=>m.i===focus.i&&m.j===focus.j);
  if(point){
   ctx.strokeStyle='#ff5a3d';ctx.lineWidth=2.7;
   ctx.beginPath();ctx.arc(point.x,point.y,Math.max(7,pitch*.54),0,Math.PI*2);ctx.stroke()
  }
 }
}
let box;
function draw(){
 const w=cv.clientWidth,h=cv.clientHeight,scale=Math.max(2,window.devicePixelRatio);
 if(!w||!h)return;
 if(cv.width!==Math.round(w*scale)||cv.height!==Math.round(h*scale)){
  cv.width=Math.round(w*scale);cv.height=Math.round(h*scale)
 }
 g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);
 const y=tile?0:$('controls').offsetHeight+8,ht=h-y-(tile?0:$('reading').offsetHeight+5);
 box={y,h:ht};g.save();g.translate(0,y);board(g,w,ht,anim?elapsed:time,overview,true,tile);g.restore();
 $('stamp').textContent=(anim?Math.floor(elapsed):time)+' min'
}
function stop(){
 cancelAnimationFrame(anim);anim=0;$('play').textContent='▶';$('play').setAttribute('aria-label','Replay trips against the clock')
}
function update(pin=true){
 stop();$('a').value=a;$('b').value=b;$('limit').value=time;
 $('all').setAttribute('aria-pressed',overview);$('all').textContent=overview?'Two hours':'All hours';
 say();draw();if(pin)writeURL()
}
$('play').onclick=()=>{
 if(anim){stop();draw();return}
 focus=null;update();const begin=performance.now();
 $('play').textContent='■';$('play').setAttribute('aria-label','Stop replay');
 function tick(now){elapsed=Math.min(time,(now-begin)/100);if(elapsed>=time){stop();draw();return}draw();anim=requestAnimationFrame(tick)}
 anim=requestAnimationFrame(tick)
};
$('limit').oninput=()=>{time=+$('limit').value;focus=null;update()};
for(const el of [$('a'),$('b')])el.onchange=()=>{a=+$('a').value;b=+$('b').value;overview=false;focus=null;update()};
$('all').onclick=()=>{overview=!overview;focus=null;update()};
cv.onclick=e=>{
 if(!marks.length)return;
 const x=e.offsetX,y=e.offsetY-box.y;
 if(y<0||y>box.h)return;
 const dist=p=>(p.x-x)**2+(p.y-y)**2;
 const m=marks.reduce((r,p)=>dist(p)<dist(r)?p:r);
 if(overview){b=m.hour;overview=false;focus=null}
 else focus={j:m.j,i:m.i};
 update()
};
cv.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Escape','Enter'].includes(e.key))return;
 e.preventDefault();
 if(e.key==='Escape'){a=4;b=16;time=60;focus=null;overview=false}
 else if(overview){
  if(e.key==='Enter')overview=false;
  else b=clamp(b+(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1),4,19)
 }else{
  const idx=focus?marks.findIndex(m=>m.i===focus.i&&m.j===focus.j):-1;
  const col=marks[0].cols,step={ArrowUp:-col,ArrowDown:col,ArrowLeft:-1,ArrowRight:1,Enter:1}[e.key];
  const m=marks[clamp(idx+step,0,marks.length-1)];focus={j:m.j,i:m.i}
 }
 update()
};
function resize(){tile=getComputedStyle(document.querySelector('.cd-head')).display==='none';shell.classList.toggle('tile',tile);draw()}
new ResizeObserver(resize).observe(shell);new ResizeObserver(draw).observe($('reading'));
document.addEventListener('cd-theme',draw);$('stage').addEventListener('cd:chart',resize);
film.addEventListener('play',()=>{stop();draw()});
CD.exporter={ready:()=>fonts,readout:()=>[$('cd-live').textContent],draw(ctx,x,y,w,h){
 ctx.save();ctx.translate(x,y);
 const wide=w/h>1.3,unit=Math.min(w/(wide?1050:600),h/(wide?485:800));ctx.scale(unit,unit);
 const ww=w/unit,hh=h/unit;
 if(wide){
  text(ctx,'MIDTOWN → JFK',0,hh*.24,23,C.ink2,'left',true);
  text(ctx,'Is an hour',0,hh*.4,62,C.ink);text(ctx,'enough?',0,hh*.54,62,C.ink);
  text(ctx,'Weekdays · Dec 2025',0,hh*.72,23,C.ink2);
  ctx.translate(370,0);board(ctx,ww-370,hh,time,overview,false)
 }else{
  text(ctx,'Is an hour enough to get to JFK?',ww/2,42,36,C.ink,'center');
  text(ctx,'MIDTOWN  /  WEEKDAYS  /  DEC 2025',ww/2,95,20,C.ink2,'center',true);
  ctx.translate(0,139);board(ctx,ww,hh-139,time,overview,false)
 }
 ctx.restore()
}};
update(false);fonts.then(resize)
})();
