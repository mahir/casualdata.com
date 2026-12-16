(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const cv = byId('cv'), stage = byId('stage'), C = CD.colors;
  const edge = byId('edge'), loss = byId('loss');
  const {grids, inside, cubicInches} = window.DATA;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fonts = Promise.all([
    document.fonts.load(`600 32px ${C.sans}`),
    document.fonts.load(`400 14px ${C.mono}`)
  ]);
  const clamp = (v,a=0,b=1) => Math.max(a,Math.min(b,v));
  const inches = n => {
    const whole = Math.floor(n/16), rem = n%16;
    const part = ['','1/16','⅛','3/16','¼','5/16','⅜','7/16','½','9/16','⅝','11/16','¾','13/16','⅞','15/16'][rem];
    return (whole || !rem ? String(whole) : '') + (whole && part.includes('/') ? ' ' : '') + part;
  };
  const describe = g => inches(g.edge16)+' in cubes, '+(g.loss16 ? inches(g.loss16)+' in left per dimension' : 'no padding');
  const statement = g => g.top.count === g.side.count ? 'Both boxes fit '+g.top.count+' gifts.' :
    'The '+(g.top.count>g.side.count?'deep':'wide')+' box fits '+Math.abs(g.top.count-g.side.count)+(Math.abs(g.top.count-g.side.count)===1?' more gift.':' more gifts.');
  const spare = box => {
    const least = Math.min(...box.spare16);
    return least ? 'Min gap '+inches(least)+' in' : 'Zero clearance';
  };
  const key = g => g.edge16+'-'+g.loss16;
  const initial = grids.findIndex(g => key(g)===CD.state.get('pack'));
  let current = grids[Math.max(0,initial)], start, raf, tile = false, loaded = false;
  const palette = () => C.dark ?
    {board:'#edd2a5',rim:'#b69164',base:'#21363b',ribbon:'#a7bcb9',hot:'#c92f1b',tie:'#ffd9af'} :
    {board:'#f4dfbd',rim:'#8c6841',base:'#203739',ribbon:'#bed2ca',hot:'#d52e17',tie:'#ffe0b5'};

  // Every square occupies exactly one cube edge. Ribbons and seams stay inside it.
  function gift(ctx,x,y,side,hot,p) {
    ctx.save();
    ctx.translate(x+side/2,y+side/2);
    ctx.scale(side,side);
    ctx.fillStyle=hot?p.hot:p.base;
    ctx.beginPath(); ctx.roundRect(-.46,-.46,.92,.92,.064); ctx.fill();
    ctx.fillStyle=ctx.strokeStyle=hot?p.tie:p.ribbon;
    ctx.save(); ctx.globalAlpha*=.48;
    ctx.fillRect(-.039,-.46,.078,.92); ctx.fillRect(-.46,-.039,.92,.078);
    ctx.restore();
    ctx.lineWidth=.043;
    for (let i=0;i<2;i++) {
      ctx.beginPath(); ctx.moveTo(0,0);
      ctx.bezierCurveTo(.08,-.29,.36,-.21,.21,-.06);
      ctx.quadraticCurveTo(.12,.01,0,0); ctx.stroke();
      ctx.scale(-1,1);
    }
    ctx.beginPath(); ctx.moveTo(-.12,.17); ctx.lineTo(0,0); ctx.lineTo(.12,.17); ctx.stroke();
    ctx.restore();
  }

  function diagram(ctx,w,h,g,progress=1,compact=false) {
    const p=palette();
    const unit=Math.min(w/28.5,h/(compact?27:28));
    const textScale=clamp(unit/12,.88,2.7);
    const label=(str,x,y,size,mono=false,muted=false) => {
      ctx.font=mono ? `400 ${Math.max(11.5,size*textScale)}px ${C.mono}` : `600 ${size*textScale}px ${C.sans}`;
      ctx.fillStyle=muted?C.ink2:C.ink;
      ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(str,x,y);
    };
    const center=h/2 + (compact?2.65:2.05)*unit;
    const split=w/2-1.3*unit;
    const left=split-6.8*unit, right=split+8.1*unit;
    ctx.fillStyle=C.rule; ctx.fillRect(split,center-14.9*unit,1,24.8*unit);
    function layer(i,hot) {
      const box=i?g.side:g.top, [a,b]=inside[i], [cols,rows]=box.rows;
      const cx=i?right:left, cy=i?center:center+(hot?-5.15:5.15)*unit;
      const x=cx-a*unit/2, y=cy-b*unit/2, edgeSize=unit*g.edge16/16;
      const rim=Math.max(2,unit*.24);
      ctx.fillStyle=p.rim; ctx.fillRect(x-rim,y-rim,a*unit+rim*2,b*unit+rim*2);
      ctx.fillStyle=p.board; ctx.fillRect(x,y,a*unit,b*unit);
      // Shade the length reserved on both axes, leaving the outside footprint fixed.
      if (g.loss16) {
        const cut=unit*g.loss16/16;
        ctx.fillStyle=p.rim;
        ctx.fillRect(x+a*unit-cut,y,cut,b*unit);
        ctx.fillRect(x,y+b*unit-cut,a*unit,cut);
      }
      for(let row=0;row<rows;row++) for(let col=0;col<cols;col++) {
        ctx.globalAlpha=hot ? clamp(progress*2-(row*cols+col)/(cols*rows)) : 1;
        gift(ctx,x+col*edgeSize,y+row*edgeSize,edgeSize,hot,p);
      }
      ctx.globalAlpha=1;
    }
    layer(0,false);layer(1,false);layer(0,true);
    for(const [i,box,cx] of [[0,g.top,left],[1,g.side,right]]) {
      const name=i?'Wide':'Deep';
      label(name+' box',cx,center-14.55*unit,17);
      if (!compact) label((i?'SIDE':'TOP')+' LOAD  ≈'+Math.round(cubicInches[i])+' IN³',cx,center-12.94*unit,12,true,true);
      label(box.count+' gifts',cx,center-11.15*unit,24);
      if(!compact) label(spare(box),cx,center+10.95*unit,13,true);
    }
    label(g.top.count/2+' on top',left,center,12,true);
    label('One layer',right,center-7.34*unit,13,true);
  }

  function paint(now=performance.now()) {
    if(!loaded)return;
    const w=cv.clientWidth,h=cv.clientHeight,ratio=window.devicePixelRatio||1;
    if(!w||!h)return;
    if(cv.width!==Math.round(w*ratio)) cv.width=Math.round(w*ratio);
    if(cv.height!==Math.round(h*ratio)) cv.height=Math.round(h*ratio);
    const ctx=cv.getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0); ctx.clearRect(0,0,w,h);
    const t=start==null||reduced.matches?1:clamp((now-start)/850);
    diagram(ctx,w,h,current,t,tile);
    cancelAnimationFrame(raf);
    if(t<1)raf=requestAnimationFrame(paint);
  }
  let timer;
  function update(index, intermediate=false) {
    clearTimeout(timer);
    current=grids[Math.max(0,index)];
    edge.value=current.edge16; loss.value=current.loss16;
    byId('size').textContent=inches(current.edge16)+' in';
    edge.setAttribute('aria-valuetext',inches(current.edge16)+' inches');
    byId('less').disabled=current.edge16===32;
    byId('more').disabled=current.edge16===40;
    for(const [i,name] of ['top','side'].entries()){
      const b=current[name];
      byId(name+'-dims').textContent=inside[i].map(n=>inches(n*16)).join(' × ')+' in';
      byId(name+'-rows').textContent=b.rows.join(' × ')+' = '+b.count;
    }
    const detail=(b)=> b.count+' gifts, '+b.rows.join(' by ')+', '+spare(b);
    if(!intermediate)CD.announce(describe(current)+'. Deep box, '+detail(current.top)+'. Wide box, '+detail(current.side)+'. '+statement(current));
    start=null; paint();
  }
  // On a quarter-inch jump, stop at each verified sixteenth so the column
  // goes before the row. Keep the selected endpoint in the share link.
  let cycle=false;
  function change(index) {
    const target=grids[Math.max(0,index)];
    const step=()=>{
      if(!reduced.matches && target.edge16>current.edge16+1){
        update(lookup(current.edge16+1),true);
        timer=setTimeout(step,245);
      } else update(index);
    };
    if(cycle)step();else update(index);
    cycle=false;
  }
  const sel=CD.selection({initial,key:'pack',encode:i=>key(grids[i]),onChange:change});
  const lookup=(n,l=current.loss16)=>grids.findIndex(g=>g.edge16===n&&g.loss16===l);
  const nudge=dir=>lookup(clamp(current.edge16+dir,32,40));
  const nextExample=()=>{
    const n=grids[Math.max(0,sel.pinned)].edge16;
    cycle=true;
    return lookup(n<36?36:n<40?40:32);
  };
  CD.bindSelection(cv,sel,{
    at:e=>e.type==='pointerdown'?nextExample():sel.pinned,
    step:(_,dir)=>{const i=nudge(dir);if(i===sel.pinned)update(i);return i;}
  });
  cv.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();sel.pin(nextExample());}
  });
  function pin(index) {
    if(index===sel.pinned) update(index);
    else sel.pin(index);
  }
  byId('more').onclick=()=>pin(nudge(1));
  byId('less').onclick=()=>pin(nudge(-1));
  edge.oninput=loss.onchange=()=>pin(lookup(+edge.value,+loss.value));
  byId('settings').onkeydown=e=>{if(e.key==='Escape')sel.pin(-1);};
  const chosen=()=>grids[Math.max(0,sel.pinned)];
  CD.exporter={
    ready:()=>fonts,
    readout:()=>[describe(chosen())],
    draw(ctx,x,y,w,h) {
      ctx.translate(x,y);
      const g=chosen(), tall=h>w;
      const fs=Math.min(w/14,h/12);
      const line=(str,cx,cy,size,face)=>{
        ctx.font=face+' '+size+'px '+(face==='600'?C.sans:C.mono);
        ctx.fillStyle=C.ink;ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText(str,cx,cy);
      };
      const cx=tall?w/2:w*.22,cy=tall?h*.105:h*.48;
      line('USPS MEDIUM FLAT RATE',cx,cy-fs*1.4,fs*.55,'400');
      const result=statement(g).split(' fits ');
      if(result.length===2){
        line(result[0]+' fits',cx,cy-fs*.25,fs,'600');
        line(result[1],cx,cy+fs*.85,fs,'600');
      }else{
        line('Both boxes fit',cx,cy-fs*.25,fs,'600');
        line(g.top.count+' gifts.',cx,cy+fs*.85,fs,'600');
      }
      line(inches(g.edge16)+' IN CUBES · STRAIGHT ROWS',cx,cy+fs*1.98,fs*.49,'400');
      line(g.loss16?inches(g.loss16)+' IN LEFT PER DIMENSION':'NO PADDING',cx,cy+fs*2.65,fs*.49,'400');
      const dx=tall?0:w*.43,dy=tall?cy+fs*3.2:0;
      ctx.translate(dx,dy); diagram(ctx,w-dx,h-dy,g);
    }
  };
  const movie=byId('cd-film');
  if(movie){
    const track=document.createElement('track');
    Object.assign(track,{kind:'captions',label:'English',srclang:'en',src:'narration.vtt'});
    movie.appendChild(track);
    // Give native subtitles and transport controls their own space under the gifts.
    function fitCaptions() {
      if(movie.hidden || document.fullscreenElement)return;
      const wide=movie.dataset.cut==='wide', aspect=wide?16/9:9/16;
      const box=CD.headBox(stage);
      const left=box?Math.round(box.x+box.w+24):0;
      const width=stage.clientWidth-left-(box?Math.round(box.x):0), height=stage.clientHeight;
      const on=track.track.mode==='showing';
      const band=on?Math.min(height*.22,wide?104:58):0;
      const w=Math.min(width,(height-band)*aspect), h=w/aspect+band;
      Object.assign(movie.style,{
        width:Math.round(w)+'px',height:Math.round(h)+'px',
        left:Math.round(left+(width-w)/2)+'px',top:Math.round((height-h)/2)+'px',
        objectPosition:on?'top center':'center'
      });
      movie.classList.toggle('subtitled',on);
    }
    movie.textTracks.addEventListener('change',fitCaptions);
    movie.addEventListener('loadedmetadata',fitCaptions);
    document.addEventListener('fullscreenchange',fitCaptions);
    new ResizeObserver(fitCaptions).observe(stage);
    new MutationObserver(fitCaptions).observe(movie,{attributes:true,attributeFilter:['hidden']});
  }
  update(initial);
  new ResizeObserver(()=>{
    tile=getComputedStyle(stage).position==='fixed';
    stage.classList.toggle('tile',tile); paint();
  }).observe(stage);
  new ResizeObserver(()=>paint()).observe(cv);
  document.addEventListener('cd-theme',()=>paint());
  stage.addEventListener('cd:chart',()=>paint());
  fonts.then(()=>{loaded=true; if(sel.pinned<0)start=performance.now();paint();});
})();
