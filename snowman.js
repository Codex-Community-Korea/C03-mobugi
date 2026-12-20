import {T,part,group,shadow} from './world.js'

const ball=new T.SphereGeometry(1,28,18)
const flake=new T.IcosahedronGeometry(1,1)
const tube=new T.CylinderGeometry(1,1,1,32)
const frost=0xf2faff,coal=0x19192a,red=0xe41834,cream=0xffecbc
const oval=(parent,x,y,z,w,h,d,color)=>part(parent,x,y,z,w,h,d,color,ball)

// A separate little rig keeps the toddler's proportions and mitten reach independent of the adults.
export function toddler(parent){
  const root=group(parent),coat=group(root),head=group(coat),arms=[],legs=[]
  const honey=0xffaa19,fur=0xffe4ab
  root.position.set(-.67,0,.52)
  root.rotation.y=1.67
  head.name='Toddler head'
  head.position.y=.78
  shadow(root,0,0,.48).position.y=.07
  oval(head,0,0,-.02,.21,.212,.20,honey)
  oval(head,0,0,.061,.20,.194,.17,fur)
  oval(head,0,-.02,.095,.165,.158,.156,0xffbb90)
  oval(head,0,-.035,.25,.021,.018,.012,0xe68158)
  oval(head,0,-.077,.235,.026,.014,.012,0x802e29)
  for(let j=0;j<4;j++)oval(coat,0,.335+j*.076,0,.166-j*.006,.105,.142,honey)
  oval(coat,0,.588,0,.173,.071,.16,red)
  for(const s of [-1,1]){
    oval(head,s*.151,.152,-.01,.074,.078,.068,honey)
    oval(head,s*.158,.161,.033,.049,.051,.033,fur)
    oval(head,s*.065,-.009,.238,.016,.022,.012,coal)
    oval(head,s*.094,-.047,.219,.033,.018,.012,0xf57667)
    const arm=group(coat),leg=group(root)
    arm.position.set(s*.154,.51,0)
    leg.position.set(s*.083,.31,0)
    oval(arm,0,-.093,0,.064,.145,.075,honey)
    oval(arm,0,-.19,0,.064,.041,.068,fur)
    oval(arm,0,-.25,0,.061,.072,.066,red)
    oval(leg,0,-.10,0,.082,.15,.087,0x283752)
    oval(leg,0,-.198,.025,.087,.072,.115,0x83412a)
    arms.push(arm);legs.push(leg)
  }
  const snow=oval(arms[0],0,-.31,.045,.09,.092,.086,frost)
  function pose(t,building,running){
    const swing=Math.sin(t*(running?14:4))
    snow.visible=building
    if(building)root.rotation.y=1.67
    head.rotation.y=0
    coat.position.y=running?Math.abs(swing)*.052:0
    coat.rotation.x=building?.14+.12*swing:0
    head.rotation.x=building?-.25:-.42
    for(let i=0;i<2;i++){
      const step=(i?1:-1)*swing
      arms[i].rotation.z=0
      arms[i].rotation.x=building?-1.76+step*.24:running?-.8+step:-.28
      legs[i].rotation.x=running?step*.66:0
    }
  }
  function offer(u,point){
    snow.visible=false
    root.rotation.y=1.67-u*.96
    coat.rotation.x=.12-.15*u
    head.rotation.set(-.17-.32*u,-.33*u,0)
    for(let i=0;i<2;i++)arms[i].rotation.set(-1.77-.45*u,0,(i?-1:1)*.39,'XZY')
    point.set(0,-.315,.026)
    parent.worldToLocal(arms[0].localToWorld(point))
    point.x+=.027
  }
  return {root,head,pose,offer}
}

export function snowman(parent){
  const figure=group(parent),hat=group(figure),scarf=group(figure),loose=[]
  figure.name='Snowman'
  figure.scale.setScalar(.84)
  const buttons=[],patches=[]
  function pack(p){
    const patch=oval(figure,0,0,0,.127,.102,.054,frost)
    patch.position.copy(p).divideScalar(figure.scale.x)
    patch.rotation.y=p.x*1.7
    patches.push(patch)
    if(patches.length>5)patches.shift().removeFromParent()
  }
  const ice=0xe2eeff
  const head=group(figure)
  head.name='Snowman head'
  head.position.y=1.73
  oval(head,0,0,0,.37,.366,.37,frost)
  for(const [y,r] of [[.49,.61],[1.15,.465]]){
    oval(figure,0,y,0,r,r*.99,r,frost)
  }
  for(let i=-2;i<=2;i++){
    oval(head,i*.069,-.137+i*i*.014,.345-i*i*.004,.022,.022,.021,coal)
  }
  for(const side of [-1,1]){
    oval(head,side*.127,.065,.342,.043,.052,.035,coal)
    oval(head,side*.127-.01,.08,.373,.009,.01,.006,frost)
    oval(head,side*.205,-.037,.308,.056,.033,.014,0xff9a84).rotation.y=side*.59
    const twig=group(figure)
    twig.position.set(side*.39,1.12,0);twig.rotation.z=-side*1.04
    part(twig,0,.25,0,.026,.57,.027,0x69391e,tube)
    part(twig,side*-.06,.43,0,.019,.26,.018,0x69391e,tube).rotation.z=side*.59
    part(twig,side*.06,.425,0,.016,.2,.016,0x69391e,tube).rotation.z=-side*.72
    loose.push(twig)
  }
  const nose=part(head,-.023,-.013,.457,.071,.286,.071,0xff6812,new T.ConeGeometry(1,1,18))
  nose.rotation.set(1.56,0,.23)
  for(let i=0;i<3;i++){
    const button=oval(figure,0,1.265-i*.166,.455-i*(i-1)*.023,.05,.05,.034,coal)
    button.visible=false;buttons.push(button);loose.push(button)
  }
  scarf.position.y=1.446
  for(const [y,r] of [[0,.398],[.075,.37]])oval(scarf,0,y,0,r,.085,r,red)
  const tail=group(scarf)
  tail.position.set(.185,-.018,.353);tail.rotation.z=.22;tail.rotation.x=-.10
  for(let i=0;i<8;i++)part(tail,0,-i*.054,0,.14,.056,.056,[1,5,6].includes(i)?cream:red)
  for(let i=-2;i<=2;i++)part(tail,i*.029,-.45,0,.017,.085,.024,red)
  hat.position.set(.015,1.996,0);hat.rotation.z=-.115
  part(hat,0,0,0,.43,.054,.43,coal,tube)
  part(hat,0,.181,0,.287,.346,.287,0x1c2131,new T.CylinderGeometry(1.08,.95,1,40))
  part(hat,0,.095,0,.294,.107,.294,red,tube)
  oval(hat,0,.36,0,.316,.041,.319,ice)
  for(let i=0;i<3;i++){
    oval(hat,-.184-i*.048,.151+i*.046,.234,.051,.124,.03,0x138156).rotation.z=.37+i*.45
    oval(hat,-.202+Math.cos(i*2.1)*.035,.151+Math.sin(i*2.1)*.035,.269,.04,.04,.042,red)
  }
  loose.push(scarf)
  const drift=group(parent)
  oval(drift,0,0,0,1.8,.074,1.36,ice)
  for(let i=0;i<38;i++){
    const a=i*2.4,r=.086+Math.random()*.19
    oval(drift,Math.sin(a)*1.55,0,Math.cos(a)*1.18,r*1.25,r*.54,r,ice)
  }
  for(const [x,z] of [[-1.56,.44],[1.55,-.23],[2.7,-1.1],[-2.8,-1.3]]){
    for(let i=0;i<5;i++)oval(drift,x+Math.cos(i*2.4)*.24,.06,z+Math.sin(i*2.4)*.19,.21,.16,.2,frost)
  }
  shadow(parent,0,0,1.1).position.y=.081
  const fragments=[],chunks=new T.InstancedMesh(flake,new T.MeshLambertMaterial({color:frost}),105)
  chunks.visible=false;chunks.frustumCulled=false;parent.add(chunks)
  const dummy=new T.Object3D()
  const headSpeed=new T.Vector3(),hatSpeed=new T.Vector3()
  function knockHead(yaw){
    parent.attach(head);parent.attach(hat)
    headSpeed.set(-3.6,1.72,-2.1).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw)
    hatSpeed.set(-2,3.12,-1.27).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw)
  }
  function tumble(dt){
    for(const [piece,v,r] of [[head,headSpeed,.31],[hat,hatSpeed,.18]]){
      v.y-=11*dt
      piece.position.addScaledVector(v,dt)
      if(piece.position.y<r+.03){
        piece.position.y=r+.03
        v.y=Math.abs(v.y)*.29;v.x*=.73;v.z*=.73
      }
      piece.rotation.z+=dt*Math.hypot(v.x,v.z)*1.9
      piece.rotation.x-=dt*v.y
    }
  }
  function smash(yaw){
    figure.visible=false
    chunks.visible=true
    for(let i=0;i<chunks.count+loose.length;i++){
      const obj=loose[i-chunks.count]
      if(obj)parent.attach(obj)
      const pos=obj?.position||new T.Vector3((Math.random()-.5)*.62,.12+Math.random()*1.02,(Math.random()-.5)*.57)
      const angle=i*2.4,v=.89+Math.random()*3.4
      const vel=new T.Vector3(Math.cos(angle)*v,Math.random()*4.6,Math.sin(angle)*v-1.8).applyAxisAngle(T.Object3D.DEFAULT_UP,yaw)
      const r=obj?.07:.034+Math.random()**3*.193
      fragments.push({obj,pos,vel,r})
    }
  }
  function fall(dt){
    fragments.forEach(({obj,pos,vel,r},i)=>{
      vel.y-=13*dt;pos.addScaledVector(vel,dt)
      if(pos.y<r+.04){
        pos.y=r+.04;vel.y=Math.abs(vel.y)*.22;vel.x*=.64;vel.z*=.64
      }
      if(obj){
        obj.rotation.z+=dt*vel.x*3;obj.rotation.x+=dt*vel.z*3
      }else{
        dummy.position.copy(pos);dummy.scale.set(r,r*.82,r)
        dummy.rotation.set(i,vel.y*.6,i*.4);dummy.updateMatrix();chunks.setMatrixAt(i,dummy.matrix)
      }
    })
    chunks.instanceMatrix.needsUpdate=true
  }
  return {knockHead,tumble,smash,fall,buttons,pack,figure}
}
