// Draw a New York cab at roof level. Nose to the right. Prepaint small cars once.
window.Cabs=(()=>{
 const cache=new Map();
 function paint(g,on){
  const shell=on?'#ffb806':'#ababab',glass=on?'#151515':'#171717';
  function box(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
  function path(d,c){g.fillStyle=c;g.fill(new Path2D(d))}
  function shade(...colors){const v=g.createLinearGradient(0,0,0,90);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v}
  const enamel=on?shade('#d88a00','#ffe667','#ffbc05','#ffbf00','#fca606','#a05100'):shade('#414141','#bdbdbd','#8a8a8a','#555555');
  box(1,7,194,82,23,'#11111177');
  box(1,3,196,82,22,glass);
  box(2,4,194,79,20,enamel);
  box(13,5,167,4,2,on?'#fff1a6':'#eaeaea');
  for(const y of [0,79])box(117,y,8,11,3,shell);
  path('M35 21 Q40 10 56 10 H111 Q142 12 152 24 Q158 45 152 66 Q142 78 111 79 H56 Q40 79 35 68 Q30 46 35 21',glass);
  path('M127 17 Q149 18 151 34 L151 56 Q149 69 127 72 L131 48Z',on?'#333333':'#333333');
  path('M129 18 L147 23 L152 43 L130 55Z','#ffffff20');
  path('M39 26 L55 15 L51 60 L36 51Z','#ffffff22');
  box(57,14,70,61,10,enamel);
  box(60,16,63,2,1,on?'#fff4b1':'#cccccc');
  box(65,21,53,47,7,on?'#ffbf06':'#838383');
  box(4,20,5,16,2,on?'#563d00':'#555555');box(4,53,5,16,2,on?'#563d00':'#555555');
  box(188,14,5,18,2,on?'#fffde1':'#999999');box(188,57,5,18,2,on?'#fffde1':'#999999');
  box(194,35,3,19,1,glass);
  box(159,16,19,2,1,'#ffffff77');box(159,70,19,2,1,'#0002')
 }
 function car(g,x,y,w,on){
  const scale=w>160?5:w>38?1:.5,key=scale+':'+on;
  if(!cache.has(key)){
   const cv=document.createElement('canvas');cv.width=200*scale;cv.height=90*scale;
   const k=cv.getContext('2d',{willReadFrequently:true});k.scale(scale,scale);paint(k,on);cache.set(key,cv)
  }
  g.drawImage(cache.get(key),x-w/2,y-w*.225,w,w*.45);
 }
 return {car};
})();
