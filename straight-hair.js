import * as T from 'three'

// A shared strip of fine strands. The alpha cutout separates the wispy ends
// without sorting transparent faces, including in the group photo.
function strands(){
  const w=256,h=64,rgba=new Uint8Array(w*h*4)
  const noise=Array.from({length:w},(_,i)=>T.MathUtils.euclideanModulo(Math.sin(i*37.1)*31415.9,1))
  for(let x=0;x<w;x++){
    const tone=14+noise[x]*17+3*Math.sin(.24*x)+2*Math.cos(.077*x)
    const end=h*(.903+.075*noise[x]+.018*Math.sin(.18*x))
    for(let y=0;y<h;y++){
      const v=tone*(1+.5*Math.exp(-((y-13)**2)/24))
      rgba.set([v,v,v*1.22,y<end?255:0],(w*y+x)*4)
    }
  }
  const map=new T.DataTexture(rgba,w,h)
  map.colorSpace=T.SRGBColorSpace
  map.wrapS=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
export const hairMaterial=new T.MeshStandardMaterial({
  map:strands(),roughness:.69,metalness:.21,side:T.DoubleSide,alphaTest:.46
})

// Both Mixamo women are in centimetres with +Z facing forward. The roots
// follow the skull, while the ends stay on the jacket as the head turns.
export function straightHair(skeleton,variant,padded){
  const {sin,cos,PI}=Math
  const head=skeleton.bones.findIndex(b=>b.name==='Head')
  const neck=skeleton.bones.findIndex(b=>b.name==='Neck')
  const chest=skeleton.bones.findIndex(b=>b.name==='Spine2')
  const part=[0,0,3.2][variant],length=[0,9,4][variant]
  const positions=[],uv=[],joints=[],weights=[],triangles=[]
  // A column runs along a lock, keeping the texture aligned with the part.
  function surface(columns,rows,repeat,profile){
    const start=positions.length/3
    for(let col=0;col<=columns;col++){
      const u=col/columns
      const fibre=sin(43*u)+.55*sin(127*u)+.45*sin(219*u)
      const path=new T.CatmullRomCurve3(profile(u,fibre))
      for(let row=0;row<=rows;row++){
        const {x,y,z}=path.getPoint(row/rows)
        positions.push(x,y,z)
        uv.push(u*repeat,(row/rows)**1.45)
        const root=T.MathUtils.smoothstep(y,144,158)
        const tip=1-T.MathUtils.smoothstep(y,135,150)
        joints.push(head,neck,chest,0)
        weights.push(root,1-root-tip,tip,0)
        if(row&&col){
          const i=start+col*(rows+1)+row,j=i-rows-1
          triangles.push(j-1,j,i,i,i-1,j-1)
        }
      }
    }
  }
  // Horizontal sections from the crown over the ears and behind the collar.
  // Each section opens further at the front to leave the face uncovered.
  const sections=[
    // height, half width, back, front, opening angle
    [175.7,0,4,4,0],[175,4.5,-1,10,0],[173,7,-4.1,13.3,0],
    [170.4,8.6,-5.9,14.7,0],[167,9.35,-6.7,15.2,.62],
    [162,9.9,-7.4,15,.91],[157,10.1,-8.9,14.3,1.11],
    [152,10.6,-11.3,11,1.35],[147,11.9,-13,6,1.89],
    [142,12.9,-13.2,4,2.05],[133,13.2,-12,3,2.16],
    [121,13.6,-11,2,2.21],[109-length,13,-11,2,2.24]
  ]
  surface(80,28,2,(u,fibre)=>sections.map(([y,w,back,front,gap])=>{
    const a=gap+2*u*(PI-gap),edge=Math.abs(2*u-1)
    const roots=T.MathUtils.smoothstep(y,162,171)
    const tips=1-T.MathUtils.smoothstep(y,111-length,125)
    const x=(w+.08*fibre)*sin(a)+part*roots*edge**5
    const z=back+(front-back)*(.5+.5*cos(a))+.08*fibre*cos(a)
    return new T.Vector3(x,y+tips*(6*edge*edge+fibre),z-(padded?7:4)*(1-T.MathUtils.smoothstep(y,119,156)))
  }))
  // Frame the cheeks, then fan out over the scarf. The side part leaves
  // one shoulder free, the centre part has a long section on each side.
  for(const side of [-1,1]){
    if(variant===2&&side===1)continue
    const depth=padded?5.2:2.3
    const locks=[
      // height, lateral centre, depth, half width, sweep toward the ear
      [175,part*side+1.5,6,1.5,1],
      [172,part*side+3.5,11.6,3.4,2.4],
      [168.9,5.8+.55*part*side,11,3.2,4.5],
      [164,8.4,9,2.25,5.3],[158,8.95,8,2.1,5],
      [152,9.45,9.1,2.4,4.75],[146,10.35,12,3.3,3.6],
      [139,10.9,13.5+depth,3.55,1.45],[132,10.6,16.1+depth,3.3,1],
      [125,10,16.5+depth,3,.95],[116-length,9.5,16+depth,2,.75]
    ]
    surface(32,26,.64,(u,fibre)=>locks.map(([y,x,z,w,d])=>{
      const t=u*2-1,round=1-t*t,tips=1-T.MathUtils.smoothstep(y,117-length,132)
      return new T.Vector3(side*(x+w*t+round*d*.18),y+tips*(1.4*fibre+4*t*t),
        z-d*t+round*1.25+.12*fibre)
    }))
  }
  if(variant===0){
    // Soft, straight fringe above the eyes.
    surface(40,10,1,(u,fibre)=>{
      const t=2*u-1,edge=t*t
      return [[174.8,4.3,8],[172.6,6,13],[168.6,7.3,15.7],[165.1-2*edge+.15*fibre,8,15.9]]
        .map(([y,w,z])=>new T.Vector3(w*t,y,z-4*edge+.085*fibre))
    })
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(joints,4))
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
  geo.setIndex(triangles)
  geo.computeVertexNormals()
  return geo
}
