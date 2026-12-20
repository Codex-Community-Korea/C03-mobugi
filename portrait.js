import {T,cam,renderer,scene,clearWires,halos,part} from './world.js'
import {pointBone} from './smalltalk.js'
import {maxAura} from './rules.js'
import {snowman} from './snowman.js'

const {lerp,smoothstep:ease}=T.MathUtils
const photoWidth=1600,photoHeight=1000,photoFov=48
const shutter=7.55
const cut=.68

// Take one full-width exposure, including the edges outside a portrait phone's viewport.
// Read the WebGL buffer immediately after drawing, before the browser clears it.
function expose(){
  const lens=cam.clone(false)
  lens.aspect=photoWidth/photoHeight
  lens.fov=photoFov
  lens.updateProjectionMatrix()
  const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio()
  try{
    renderer.setDrawingBufferSize(photoWidth,photoHeight,1)
    renderer.render(scene,lens)
    return renderer.domElement.toDataURL('image/jpeg',.96)
  }finally{
    renderer.setDrawingBufferSize(size.x,size.y,ratio)
  }
}

// Five people in front, six on each of the two banks, mirrored around the child.
function positions(bystanders,center){
  const people=[...bystanders].sort((a,b)=>a.start.x-b.start.x)
  const lineup=[]
  for(const side of [-1,1]){
    const half=Math.floor(people.length/2)
    const wing=side<0?people.slice(0,half):people.slice(half)
    wing.sort((a,b)=>Math.abs(a.start.x)-Math.abs(b.start.x))
    const rows=[[],[],[]]
    for(const [i,b] of wing.entries())rows[i%3===2?0:i%3===0?1:2].push(b)
    for(const [row,members] of rows.entries()){
      for(const [col,{n,start}] of members.entries()){
        const x=[1.15,1.03,1.18][row]+col*[.74,.82,.90][row]
        const seat=new T.Vector3(side*x,[0,.70,1.42][row],center-row*1.29-col*.115)
        const near=new T.Vector3(side*(.83+col*.65+row*.04),0,center+.28-row*.81+col*.10)
        lineup.push({n,start,near,seat,side,row,col})
      }
    }
  }
  return lineup
}

function moveGuest(guest,t,center,dt){
  const {n,start,near,seat,side,row,col}=guest
  const arrive=1.28+.042*col+.055*row
  const approach=Math.min(1,(t-cut)/(arrive-cut)),spread=ease(t,4.14+row*.09,5.9+col*.055)
  const before=n.p.clone()
  n.p.lerpVectors(start,near,approach).lerp(seat,spread)
  const speed=Math.min(5.4,before.distanceTo(n.p)/Math.max(dt,.001))
  const cameraYaw=Math.atan2(-n.p.x,center+6.55-n.p.z)
  const toward=Math.atan2(-n.p.x,center-n.p.z)
  const walk=Math.atan2(n.p.x-before.x,n.p.z-before.z)
  n.angle=t<.92&&speed>.1?walk:t<4.14?toward:spread<.86?walk:cameraYaw
  if(n.animate)n.animate(dt,speed,false)
  else{
    n.root.rotation.y=n.angle
    const stride=Math.sin(13*t+n.i)*Math.min(.72,speed*.30)
    n.body.position.y=Math.abs(stride)*.1
    for(const i of [0,1]){
      n.legs[i].rotation.x=i?stride:-stride
      n.arms[i].rotation.set(i?-stride:stride,0,0)
    }
  }
  // Front ranks press snow on with both hands. Neighbors farther back toss it in.
  const reach=ease(t,.85,1.3)-ease(t,3.85,4.25)
  const posing=ease(t,5.98,6.48)
  const sway=Math.sin(t*6+n.i)
  if(reach>0){
    const press=.5+.5*Math.sin(7*t+row+side)
    const height=lerp(-.85,.56,ease(t,1.31,3.48))+.12*sway
    if(n.joints){
      const j=n.joints
      j.Spine.rotation.x+=reach*(.29+.10*press)
      for(const arm of ['Left','Right']){
        const sign=arm==='Left'?1:-1
        pointBone(j[arm+'Arm'],.20*sign,height-.35,.62+press*.38,toward,reach)
        pointBone(j[arm+'ForeArm'],-.15*sign,height+.40*(1-press),1,toward,reach)
      }
    }else for(const arm of n.arms)arm.rotation.x=-reach*(1.46+height+.17*press)
  }else if(posing>0){
    n.root.rotation.y=cameraYaw
    const hand=side>0?'Left':'Right'
    const waving=(col+row)%2===0||row===2
    if(n.joints){
      const j=n.joints
      j.Spine.rotation.z+=side*.09*posing
      j.Head.lookAt(cam.position)
      if(waving){
        pointBone(j[hand+'Arm'],side,.57,.61,cameraYaw,posing)
        pointBone(j[hand+'ForeArm'],side*.21*sway,1,.12,cameraYaw,posing)
      }
    }else{
      n.body.rotation.z=side*.06*posing
      if(waving)n.arms[side>0?1:0].rotation.z=side*posing*(2.58+.16*sway)
    }
  }
}

// Each handful follows a short arc from a moving hand to the growing snowman.
// The smaller fragments scatter and fall from the point of contact.
function handfuls(set,guests){
  const bits=6
  const snow=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),
    new T.MeshLambertMaterial({color:0xf5fcff}),guests.length*bits)
  set.add(snow)
  snow.frustumCulled=false
  const obj=new T.Object3D()
  const throws=guests.map(({n,side,col},i)=>{
    const a=2.4*i,h=.21+i/guests.length*1.82
    const r=h<.9?.51:h<1.52?.42:.29
    const end=new T.Vector3(r*side*Math.cos(a)*.8,h,r*(.5+Math.sin(a)*.4))
    return {n,end,land:1.49+i*.060,flight:.18+.049*col}
  })
  return t=>{
    let count=0
    for(const shot of throws){
      const {n,end,land,flight}=shot
      const age=t-land
      if(age< -flight||age>.49)continue
      if(age<0){
        const hand=n.joints?.RightHand
        if(!shot.start)shot.start=hand?set.worldToLocal(hand.getWorldPosition(new T.Vector3())):
          n.p.clone().sub(set.position).setY(1.25)
        const u=1+age/flight
        obj.position.lerpVectors(shot.start,end,u)
        obj.position.y+=5*u*(1-u)*flight*flight
        obj.scale.setScalar(.14)
        obj.updateMatrix();snow.setMatrixAt(count++,obj.matrix)
      }else for(let i=0;i<bits;i++){
        const a=i*2.4+n.i
        obj.position.copy(end)
        obj.position.x+=age*1.9*Math.cos(a)
        obj.position.z+=age*(1.1+Math.sin(a))
        obj.position.y+=age*(1.6+Math.sin(a)-6*age)
        obj.scale.setScalar((.026+i*.008)*(1-age/.49))
        obj.updateMatrix();snow.setMatrixAt(count++,obj.matrix)
      }
    }
    snow.count=count
    snow.instanceMatrix.needsUpdate=true
  }
}

function cover(snow,t){
  snow.figure.visible=t>1.26
  snow.figure.scale.setScalar(1.055)
  for(const [i,layer] of snow.layers.entries()){
    const scale=ease(t,1.26+i*.72,2.37+i*.67)
    const r=(i?.465:.61)*scale
    layer.scale.set(r,r*.99,r)
    layer.position.y=i?1.15:.49*scale
  }
  const top=ease(t,2.76,3.49)
  snow.head.scale.setScalar(top)
  snow.scarf.scale.setScalar(ease(t,2.85,3.28))
  snow.twigs.forEach(arm=>arm.scale.setScalar(ease(t,2.56,3.14)))
  snow.buttons.forEach((button,i)=>button.visible=t>=3.08+.13*(2-i))
  snow.hat.visible=t>3.45
  const fall=ease(t,3.45,3.97)
  snow.hat.position.y=1.996+1.42*(1-fall)+.09*Math.sin(Math.PI*ease(t,3.97,4.21))
  snow.hat.rotation.z=-.115+(1-fall)*.56
}

export function snowPortrait({set,child,hero,bystanders,charge,sound,rustle,impact,begin,finish}){
  const snow=snowman(set)
  snow.figure.visible=false
  const center=set.position.z
  const guests=positions(bystanders,center)
  const flakes=handfuls(set,guests)
  const banks=new T.Group()
  set.add(banks)
  const drift=new T.SphereGeometry(1,24,12)
  for(const {seat,row} of guests)if(row){
    part(banks,seat.x,0,seat.z-center,1.02,seat.y+ .08,.91,0xe0edff,drift)
  }
  const initial=cam.position.clone(),pitch=cam.rotation.x,fov=cam.fov
  const portrait=cam.aspect<.8
  const childStart=child.root.position.clone()
  hero.p.set(0,0,center)
  hero.angle=hero.root.rotation.y=0
  const cues=[
    [.15,()=>rustle(.63,.32,960)],
    [.52,()=>rustle(.64,.47,1850)],
    [1.23,()=>begin('snow')],
    ...[1.45,1.86,2.28,2.67,3.05,3.41,3.94].map((at,i)=>[at,()=>{
      sound([392,494,587,659,784,988,1175][i],.55,.067)
      rustle(.24,.39,1850)
    }]),
    [4.14,()=>begin('gather')],
    [6.14,()=>begin('pose')],
    ...[6.16,6.66,7.16].map(at=>[at,()=>sound(988,.10,.043)])
  ]
  let time=0,photo,cue=0,framed=false
  return dt=>{
    time+=dt
    if(photo){
      impact.style.opacity=1-ease(time,shutter,shutter+.41)
      if(time>shutter+.54)finish(photo)
      return
    }
    while(cue<cues.length&&time>=cues[cue][0])cues[cue++][1]()
    const pull=ease(time,.53,1.36),wide=ease(time,4.17,6.11)
    const swipe=ease(time,.46,cut)-ease(time,cut,.96)
    impact.style.opacity=swipe
    cam.position.set(-.32*Math.sin(pull*Math.PI),
      lerp(lerp(initial.y,1.26,pull),1.60,wide),
      lerp(lerp(initial.z,3.29+center,pull),center+6.55,wide))
    cam.rotation.set(lerp(lerp(pitch,-.04,pull),.102,wide),0,0)
    cam.fov=lerp(lerp(fov,portrait?65:48,pull),portrait?66:photoFov,wide)
    cam.updateProjectionMatrix()
    clearWires(cam.position)
    halos.material.opacity=.64+.12*wide
    // Repeat the opening rush towards the viewer, then reveal the player as the camera pulls back.
    if(time<cut)charge(dt,time)
    else{
      if(!framed){
        for(const {n,start} of guests)start.copy(n.p)
        framed=true
      }
      for(const g of guests)moveGuest(g,time,center,dt)
    }
    const step=ease(time,.04,1.03)
    child.root.position.set(lerp(childStart.x,-.83,step),0,lerp(childStart.z,.98,step)-.47*wide)
    child.root.rotation.y=lerp(0,1.96,step)*(1-wide)
    child.pose(time,false,step>0&&step<1)
    child.head.rotation.x=lerp(-.54,-.13,wide)
    child.arms[0].rotation.z=-wide*(2.56+.34*Math.sin(time*6))
    hero.root.visible=time>=cut&&time<3.37
    if(hero.root.visible){
      hero.step({dt,speed:0,jump:0,duck:false,attack:0,aura:maxAura,recoil:0})
    }
    cover(snow,time)
    flakes(time)
    banks.visible=wide>0
    banks.scale.y=wide
    if(time>=shutter){
      begin('shutter')
      photo=expose()
      rustle(.11,.53,4200);sound(410,.12,.08,74)
      impact.style.opacity=1
    }
  }
}
