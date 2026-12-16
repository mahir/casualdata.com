// All coordinates are in a common north-up local projection, including multipart zones.
const city=CITY.zones,byId=Object.fromEntries(city.map(z=>[z.id,z]))
const pair=city.filter(z=>z.h[4][0]>=20&&z.h[16][0]>=20),pool=new Set(pair.map(z=>z.id))
const P=new Map()
for(const [k,v] of Object.entries(MAP)){
 const p=new Path2D()
 for(const r of v.p){p.moveTo(...r[0]);for(let a of r.slice(1))p.lineTo(...a);p.closePath()}
 P.set(+k,p)
}
const INK='#151515', GOLD='#ffca05', PAPER='#ffffff'
function hatch(ctx){
 const tile=document.createElement('canvas');tile.width=tile.height=14
 const gc=tile.getContext('2d',{willReadFrequently:true});gc.fillStyle=PAPER;gc.fillRect(0,0,14,14);gc.strokeStyle='#888';gc.lineWidth=1.7
 for(let x=-14;x<=14;x+=14){gc.beginPath();gc.moveTo(x,14);gc.lineTo(x+14,0);gc.stroke()}
 return ctx.createPattern(tile,'repeat')
}
function paintCity(ctx,fill,scale=1,stroke='#2a2a2a'){
 ctx.lineWidth=1.6/scale;ctx.lineJoin='round'
 for(const z of city){
  const p=P.get(z.id)
  ctx.fillStyle=fill(z);ctx.fill(p,'evenodd')
 }
 ctx.strokeStyle=stroke
 for(const z of city)ctx.stroke(P.get(z.id))
 ctx.fillStyle=INK;ctx.fill(P.get(132),'evenodd');ctx.stroke(P.get(132))
}
