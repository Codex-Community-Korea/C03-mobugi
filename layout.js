// The plaza stays 40 m across. Two gaps in its east side lead around one
// block of shops, joining a six-metre lane behind them.
export const plazaEdge=20
export const alley={back:26,edge:32,inner:9,outer:15}
const walls=[
  [plazaEdge,alley.back,-alley.inner,alley.inner],
  [plazaEdge,Infinity,alley.outer,Infinity],
  [plazaEdge,Infinity,-Infinity,-alley.outer]
]
const buffer=.7
export function keepOnStreet(p){
  p.x=Math.max(-plazaEdge+buffer,Math.min(alley.edge-buffer,p.x))
  p.z=Math.max(-plazaEdge+buffer,Math.min(plazaEdge-buffer,p.z))
  if(p.x<=plazaEdge-buffer)return
  // Slide along the nearest wall at both the inner and outer corners.
  for(const [left,right,top,bottom] of walls){
    const gap=Math.min(p.x-left,right-p.x,p.z-top,bottom-p.z)
    if(gap<=-buffer)continue
    if(gap===p.x-left)p.x=left-buffer
    else if(gap===right-p.x)p.x=right+buffer
    else if(gap===p.z-top)p.z=top-buffer
    else p.z=bottom+buffer
  }
}

// Clip the camera boom and sight lines against the same building footprints.
export function wallFraction(p,dx,dz,pad=0){
  let end=1
  if(dx)end=Math.min(end,((dx>0?alley.edge-pad:-plazaEdge+pad)-p.x)/dx)
  if(dz)end=Math.min(end,(Math.sign(dz)*(plazaEdge-pad)-p.z)/dz)
  if(p.x+Math.max(0,dx)<=plazaEdge-pad)return end
  for(const [left,right,top,bottom] of walls){
    if(!dx&&(p.x<=left-pad||p.x>=right+pad))continue
    if(!dz&&(p.z<=top-pad||p.z>=bottom+pad))continue
    const x1=dx?(left-pad-p.x)/dx:-Infinity,x2=dx?(right+pad-p.x)/dx:Infinity
    const z1=dz?(top-pad-p.z)/dz:-Infinity,z2=dz?(bottom+pad-p.z)/dz:Infinity
    const enter=Math.max(0,Math.min(x1,x2),Math.min(z1,z2))
    if(enter<Math.min(end,Math.max(x1,x2),Math.max(z1,z2)))end=enter
  }
  return end
}

// Point around the block when a quest target is hidden behind a shop.
export function streetGuide(from,to){
  const visible=(a,b)=>wallFraction(a,b.x-a.x,b.z-a.z,buffer)===1
  if(visible(from,to))return to
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
  let best=Infinity,goal=to
  for(const side of [-1,1]){
    const z=side*(alley.inner+alley.outer)/2
    const corners=[{x:plazaEdge-1.5,z},{x:(alley.back+alley.edge)/2,z}]
    for(const a of corners)for(const b of corners){
      if(!visible(from,a)||!visible(b,to))continue
      const length=distance(from,a)+distance(a,b)+distance(b,to)
      if(length<best){best=length;goal=visible(from,b)?b:a}
    }
  }
  return goal
}
