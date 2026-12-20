import * as T from 'three'

const {sin,cos,PI,sqrt}=Math
const {smoothstep,lerp}=T.MathUtils
const hemline={puffer:94,parka:66,coat:60,pea:83,duffle:76,shearling:94,knit:92}
const gold=0xe7b160,ink=0x292530,leather=0x462b26
// The repeat is shared across every colourway. Mipmaps soften the weave
// on distant walkers and avoid flicker on small screens.
function weave(){
  const size=64,texels=new Uint8Array(size*size*4)
  for(let i=0;i<size*size;i++){
    const x=i%size,y=Math.floor(i/size)
    const thread=cos((x+y)*PI/2)*sin(x*PI/4)
    const noise=T.MathUtils.euclideanModulo(sin(i*37.1)*31415.9,1)
    const v=220+14*thread+38*(noise-.5)
    texels.set([v,v,v,255],4*i)
  }
  const map=new T.DataTexture(texels,size,size)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.needsUpdate=true
  return map
}
const wool=new T.MeshStandardMaterial({map:weave(),vertexColors:true,side:T.DoubleSide,roughness:.95})
const nylon=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.54})

// Piecewise sections in the Mixamo T-pose, measured in centimetres.
function section(rows,t){
  const i=rows.findIndex(row=>row[0]>=t)
  if(i<=0)return rows[i===0?0:rows.length-1].slice(1)
  const a=rows[i-1],b=rows[i]
  return a.slice(1).map((v,k)=>lerp(v,b[k+1],(t-a[0])/(b[0]-a[0])))
}

// A single skinned draw per outfit. Without local FBX files, split the
// same pattern at the shoulders for the simpler articulated characters.
export function dressResident({kind,coat,trim},body,arms,skeleton){
  const quilt=kind==='puffer'||kind==='parka'
  const coatButtons=kind==='coat'||kind==='pea'
  const fur=kind==='shearling',knit=kind==='knit',duffle=kind==='duffle'
  const hem=hemline[kind],wear=quilt?nylon:wool
  const ids=skeleton&&Object.fromEntries(skeleton.bones.map((b,i)=>[b.name,i]))
  const positions=[],colors=[],faces=[],bones=[],weights=[],uv=[]
  const dye=new T.Color()
  let side=0
  function bind(x,y,z){
    let a,b,t
    if(y<48){
      const leg=x>0?'Left':'Right'
      a=leg+'Foot';b=leg+'Leg';t=smoothstep(y,8,21)
      if(z>6){b=leg+'ToeBase';t=smoothstep(z,6,15)*.75}
    }else if(side){
      const arm=side>0?'Left':'Right',d=Math.abs(x)
      if(d<28){
        a='Spine2';b=arm+'Arm';t=smoothstep(d,11,25)
      }else{
        a=arm+'Arm';b=arm+'ForeArm';t=smoothstep(d,36,46)
      }
    }else if(y<94){
      // Blend across the front instead of pinning the centre seam to the waist.
      const fall=smoothstep(94-y,0,19)*.76,left=smoothstep(x,-9,9)
      bones.push(ids.Hips,ids.LeftUpLeg,ids.RightUpLeg,0)
      weights.push(1-fall,fall*left,fall*(1-left),0)
      return
    }else if(y<109){
      a='Hips';b='Spine';t=smoothstep(y,99,109)
    }else if(y<120){
      a='Spine';b='Spine1';t=(y-109)/11
    }else if(y<140){
      a='Spine1';b='Spine2';t=smoothstep(y,120,132)
    }else{
      a='Spine2';b='Neck';t=smoothstep(y,142,151)*.8
    }
    bones.push(ids[a],ids[b],0,0)
    weights.push(1-t,t,0,0)
  }
  function grid(cols,rows,point){
    const start=positions.length/3
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [x,y,z,color,light=1]=point(i/cols,j/rows)
      positions.push(x,y,z)
      if(!quilt)uv.push((x+z*.68)/16,(y+z*.32)/16)
      dye.setHex(color).multiplyScalar(light).toArray(colors,colors.length)
      if(skeleton)bind(x,y,z)
      if(i&&j){
        const b=start+j*(cols+1)+i,a=b-cols-1
        faces.push(a-1,a,b,b,b-1,a-1)
      }
    }
  }
  function finish(){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    if(!quilt)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(faces.slice())
    g.computeVertexNormals()
    let mesh
    if(skeleton){
      g.setAttribute('skinIndex',new T.Uint16BufferAttribute(bones,4))
      g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
      mesh=new T.SkinnedMesh(g,wear)
      mesh.bind(skeleton,new T.Matrix4())
      mesh.boundingSphere=new T.Sphere(new T.Vector3(0,90,0),160)
      body.add(mesh)
    }else{
      mesh=new T.Mesh(g,wear)
      if(side){
        g.translate(-side*15,-140,1)
        g.rotateZ(-side*PI/2)
        mesh.scale.set(.013,.0108,.013)
        arms[side>0?1:0].add(mesh)
      }else{
        mesh.scale.set(.0128,.00965,.0125)
        body.add(mesh)
      }
    }
    mesh.name='Winter '+kind
    positions.length=colors.length=faces.length=uv.length=0
  }
  // Half width, back and front. Padding rolls and seams are actual relief,
  // so the profile is visible in silhouette as well as from the front.
  const shape=[
    [60,25,-19,20],[76,23,-16,18],[90,21.6,-13.6,15.1],
    [98,20.2,-12,15.8],[111,coatButtons?16.5:18.2,-9.4,15.6],
    [119,18,-9.2,16],[130,19.4,-9.4,17.3],[138,20,-9,14.1],
    [143,19,-8,10.4],[146,14.7,-6.9,8.6],[149,6,-4.4,6.7]
  ]
  const rolls=kind==='parka'?8:5
  const puff=t=>Math.abs(sin(t*PI))**.65
  function outline(y){
    const [w,back,front]=section(shape,y)
    const pad=quilt?(1+2*puff((y-hem)*rolls/(140-hem)))*(1-smoothstep(y,140,148)):0
    return [w+pad,back-pad,front+pad]
  }
  function ring(u,y,extra,color,light=1){
    const a=(u-.5)*2*PI,[w,back,front]=outline(y)
    return [(w+extra)*sin(a),y,(front+back)/2+((front-back)/2+extra)*cos(a),color,light]
  }
  const torsoRows=quilt?rolls*6:22
  grid(32,torsoRows,(u,t)=>{
    const seam=quilt?puff(t*rolls):1
    return ring(u,lerp(hem,140,t),0,coat,.65+.35*seam)
  })
  grid(32,8,(u,t)=>ring(u,140+t*9,0,kind==='puffer'?trim:coat))
  function band(y,h,c,extra=1){
    grid(32,4,(u,t)=>ring(u,y+t*h,extra+.42*sin(PI*t),c,.78+.22*sin(PI*t)))
  }
  band(hem,fur?5:knit?5:2,fur?trim:coat,.35)
  // Fold the hem back over the lining and close the gap at the collar.
  grid(32,1,(u,t)=>ring(u,hem,-4*t,coat,.57))
  const neck=quilt?coat:trim
  const collar=duffle?14:quilt?12.2:knit?8.8:10.6
  grid(32,8,(u,t)=>{
    const a=(u-.5)*2*PI
    const radius=collar*(.87+.13*sin(PI*t))*(1-.4*smoothstep(t,.8,1))
    return [radius*sin(a),142+(knit?9:8)*t,1+radius*.89*cos(a),neck,.78+.22*sin(PI*t)]
  })

  // Cut flat details against the same curved front and bind them to the
  // same joints, so the fastenings stay on the coat during animation.
  function front(x,y){
    const [w,back,f]=outline(y)
    return (f+back)/2+(f-back)/2*sqrt(Math.max(0,1-(x/w)**2))
  }
  function panel(rows,c,offset=.6,shade=1){
    const low=rows[0][0],high=rows.at(-1)[0]
    grid(6,Math.max(2,Math.ceil((high-low)/(quilt?1:2))),(u,t)=>{
      const y=lerp(low,high,t),[left,right]=section(rows,y),x=lerp(left,right,u)
      return [x,y,front(x,y)+offset+.24*sin(u*PI),c,shade*(.84+.16*sin(u*PI))]
    })
  }
  function stud(x,y,w,h,c){
    grid(10,5,(u,t)=>{
      const a=u*2*PI,r=sin(t*PI)
      return [x+w*r*sin(a),y+h*r*cos(a),front(x,y)+.9+.72*cos(t*PI),c]
    })
  }
  if(coatButtons||fur){
    panel([[121,0,0],[145,-8,8]],fur?leather:trim)
    for(const s of [-1,1]){
      const lapel=fur?trim:coat
      panel([[120,0,0],[136,s*4,s*14],[139,s*5,s*9],[141,s*6,s*14],[146,s*6,s*10]],lapel,1.1,fur?1:1.49)
      if(coatButtons)for(const y of [98,116,126])stud(5*s,y,1.26,1.26,kind==='pea'?gold:leather)
    }
    if(coatButtons){
      panel([[hem+2,6,6.45],[122,6,6.45]],coat,.54,.55)
      band(105,5,coat,1)
      panel([[105,-4,4],[110,-4,4]],gold,1.9)
      panel([[106,-3,3],[109,-3,3]],coat,2.3)
    }
  }
  if(duffle){
    panel([[hem+2,-1.4,1.4],[144,-1.4,1.4]],coat,.6,.74)
    for(const y of [105,118,131]){
      for(const s of [-1,1])stud(6*s,y,2.3,1.9,leather)
      panel([[y-.56,-6,6],[y+.56,-6,6]],0xffdab0,1.5)
      panel([[y-2.7,1.7,3.1],[y+2.7,.1,1.5]],leather,2)
    }
  }else if(fur||quilt){
    const end=fur?122:144
    panel([[hem,-.85,.85],[end,-.85,.85]],ink,.9)
    panel([[end-4,-.7,.7],[end,-.7,.7]],gold,1.55)
  }
  if(knit){
    for(const y of [100,119,134])band(y,1.65,trim,.35)
    // Nordic diamonds and a smaller zigzag border wrap around the sweater.
    for(const y of [111,127])grid(96,2,(u,t)=>{
      const zig=Math.abs((u*12)%1-.5)*2
      return ring(u,y+(t-.5)*(10*zig+.3),.54,trim)
    })
    grid(96,1,(u,t)=>ring(u,104+3*Math.abs((u*12)%1-.5)*2+1.5*t,.48,trim))
    for(let i=0;i<12;i++){
      const center=(i+.5)/12
      for(let j=0;j<4;j++)grid(2,2,(u,t)=>{
        const a=j*PI/4,x=(u-.5)*1.1,y=(t-.5)*6.5
        return ring(center+(x*cos(a)-y*sin(a))/104,127+x*sin(a)+y*cos(a),.74,trim)
      })
    }
  }else for(const s of [-1,1]){
    const y=Math.max(hem+6,87)
    if(duffle){
      panel([[y-4,s*6,s*15],[y+9,s*6,s*15]],coat,.75,.83)
      panel([[y+6,s*5.5,s*15.5],[y+10,s*5.5,s*15.5]],coat,1.1,1.15)
    }else panel([[y,s*13,s*15],[y+10,s*8,s*10]],fur?trim:coat,1,.61)
  }
  if(!skeleton)finish()
  for(side of [-1,1]){
    const arm=[[11,141,-1,4],[16,140,-.7,8],[20,140,-.6,8.4],
      [27,139,-1,7.2],[37,138,-2,6.3],[42,138,-2.3,6.2],
      [49,138.4,-2,6.6],[59,139,-1.6,5.4],[66,139.4,-1.4,4.7]]
    function sleeve(u,d,rim,c,light=1){
      const a=u*PI*2,[y,z,r]=section(arm,d)
      const lift=quilt?(.68+1.3*puff((d-16)/9))*smoothstep(d,11,17):0
      const radius=r+lift+rim
      return [d*side,y-side*radius*sin(a),z+radius*cos(a),c,light]
    }
    grid(18,quilt?36:18,(u,t)=>{
      const d=lerp(11,65,t)
      return sleeve(u,d,0,kind==='puffer'&&d<24?trim:coat,quilt?.69+.31*puff((d-16)/9):1)
    })
    grid(18,5,(u,t)=>sleeve(u,60+t*6,.7+.45*sin(PI*t),fur?trim:coat))
    grid(18,1,(u,t)=>sleeve(u,66,.7-t*3,fur?trim:coat,.76))
    if(knit||duffle)for(const d of (knit?[31,36,56]:[57])){
      grid(18,1,(u,t)=>sleeve(u,d+2*t,.45,trim))
    }
    if(!skeleton)finish()
  }
  if(!skeleton)return

  // Riding boots for wool coats, short fur-lined boots for the street.
  const top=coatButtons?40:quilt?29:23
  const shoe=coatButtons?0x342525:duffle||fur?0x925733:0x343445
  const boot=[[0,15.7,5.2,-11,15],[2.6,15.7,5.9,-11.6,15.6],
    [5,15.7,5.8,-11.5,15],[7,15.5,5.5,-11.5,12.2],[10,15.3,5.3,-11.8,5.6],
    [15,15.1,5.5,-12.1,2.8],[top,14,6.5,-11,3.7]]
  for(const s of [-1,1]){
    function shaft(lo,hi,r,c,rows){
      grid(20,rows,(u,t)=>{
        const y=lerp(lo,hi,t),[x,w,back,toe]=section(boot,y),a=2*PI*u
        return [s*x+(w+r)*sin(a),y,(toe+back)/2+((toe-back)/2+r)*cos(a),c]
      })
    }
    shaft(0,2.4,.36,0x221f22,2)
    shaft(2.4,top,0,shoe,14)
    shaft(top-3.5,top+.2,.58,coatButtons?0x1e191d:fur||quilt?0xf2dfc5:leather,2)
    for(const y of [0,top])grid(20,1,(u,t)=>{
      const [x,w,back,toe]=section(boot,y),a=2*PI*u
      return [s*x+w*t*sin(a),y,(toe+back)/2+(toe-back)*t*cos(a)/2,ink]
    })
  }
  finish()
}
