import {T,group,part,shadow} from './world.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const red=0xb21c2b,cream=0xffedcc,dark=0x161a25,gold=0xffbc40
const oval=new T.SphereGeometry(.5,10,7)
const round=new RoundedBoxGeometry(1,1,1,1,.22)
const cloth=new T.MeshLambertMaterial({vertexColors:true})
// Keep articulated joints independent; merge only their rigid pieces.
export function stitch(parent){
 const pieces=parent.children.filter(o=>o.isMesh)
 const geometry=mergeGeometries(pieces.map(m=>{
   m.updateMatrix()
   const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
   g.applyMatrix4(m.matrix)
   const rgb=new Float32Array(g.attributes.position.count*3)
   for(let i=0;i<rgb.length;i+=3)m.material.color.toArray(rgb,i)
   g.setAttribute('color',new T.BufferAttribute(rgb,3))
   m.removeFromParent()
   return g
 }))
 parent.add(new T.Mesh(geometry,cloth))
}
export function person(type,i,x,z,underwear=false){
 const root=group(),body=group(root),legs=[],arms=[]
 root.position.set(x,0,z)
 const shade=shadow(root,0,0,.73)
 const cop=type==='경찰',santa=type.includes('산타'),coat=type==='여자친구'?0xea678e:cop?0x143369:santa||type==='구세군 봉사자'?red:[0x246356,0x66263e,0xb77727,0x35405c,0x243143][i%5]
 const trim=type==='여자친구'?cream:cop?gold:santa?cream:[red,gold,0x168267,red,cream][i%5]
 const skin=[0xf1b894,0xcc8e62,0xeab18b][i%3]
 const B=(x,y,z,w,h,d,c,g=oval)=>part(body,x,y,z,w,h,d,c,g)
 if(underwear){
   B(0,1.19,0,.414,.62,.287,skin,round)
   B(0,1.43,0,.189,.245,.183,skin)
   B(0,.887,0,.429,.181,.303,red,round).name='Boxer briefs'
   B(0,.966,0,.429,.047,.309,cream,round)
 }else{
 // Quilted parka and belt
 B(0,1.13,0,.52,.71,.335,coat,round)
 for(let j=0;j<5;j++)B(0,.89+j*.116,0,.54-j*.006,.21,.355,coat)
 B(0,1.11,.175,.014,.56,.013,0x292432)
 B(0,.94,0,.551,.077,.365,dark,round)
 B(0,.94,.19,.095,.061,.018,gold,round)
 B(0,1.425,0,.45,.173,.421,trim)
 if(!santa&&!cop)B(.154,1.27,.175,.105,.39,.07,trim,round).rotation.z=.15
 }
 B(0,1.627,0,.307,.39,.331,skin)
 B(0,1.666,-.058,.328,.357,.28,0x302123)
 B(0,1.59,.16,.054,.077,.061,skin)
 B(0,1.522,.142,.077,.013,.017,0x843e37)
 for(let s of [-1,1]){
   B(s*.062,1.63,.153,.029,.024,.017,0x211b1a)
   B(s*.066,1.663,.148,.066,.012,.018,0x412824).rotation.z=s*.13
   B(s*.149,1.598,0,.048,.084,.051,skin)
   let leg=group(body);leg.position.set(s*.124,.83,0)
   if(underwear){
     part(leg,0,-.21,0,.174,.5,.211,skin,oval)
     part(leg,0,-.55,0,.129,.49,.142,skin,oval)
     part(leg,0,-.765,.039,.134,.119,.245,skin,oval)
     part(leg,0,-.04,0,.208,.22,.262,red,round)
   }else{
   part(leg,0,-.206,0,.215,.517,.233,dark,oval)
   part(leg,0,-.54,0,.17,.44,.175,dark,round)
   part(leg,0,-.738,.034,.181,.17,.31,0x261b1b,round)
   part(leg,0,-.8,.034,.188,.05,.315,0x111318,round)
   }
   stitch(leg);legs.push(leg)
   let arm=group(body);arm.position.set(s*(underwear?.218:.298),1.36,0)
   if(underwear){
     part(arm,0,-.102,0,.151,.378,.164,skin,oval)
     part(arm,0,-.41,.04,.114,.378,.128,skin,oval).rotation.x=-.2
     part(arm,0,-.608,.08,.112,.169,.116,skin,oval)
   }else{
   part(arm,0,-.136,0,.193,.426,.208,coat,oval)
   part(arm,0,-.396,.035,.164,.347,.18,coat,round).rotation.x=-.2
   part(arm,0,-.524,.063,.173,.092,.18,trim,round)
   part(arm,0,-.607,.076,.129,.188,.145,dark,oval)
   }
   stitch(arm);arms.push(arm)
 }
 if(underwear)B(0,1.766,0,.32,.154,.339,0x302123)
 else{
 B(0,1.778,0,.362,.253,.375,type==='주인공'?red:coat)
 B(0,1.731,0,.363,.105,.392,type==='주인공'?red:cop?dark:trim)
 if(cop){
   B(0,1.725,.132,.344,.044,.29,dark)
   B(0,1.79,.181,.065,.069,.025,gold)
 }else if(santa){
   B(.046,1.876,0,.265,.298,.246,red).rotation.z=-.61
   B(.167,1.988,0,.123,.126,.123,cream)
   B(0,1.459,.125,.285,.297,.158,cream)
   for(let s of [-1,1])B(s*.071,1.544,.167,.162,.079,.09,cream).rotation.z=-s*.28
 }else B(0,1.91,0,.105,.115,.105,trim)
 }
 if(type==='여자친구'){
   B(0,1.50,-.135,.377,.55,.22,0x3c242a)
   for(const side of [-1,1]){
     B(.16*side,1.635,0,.12,.167,.167,cream)
     B(.135*side,1.447,.077,.063,.345,.069,0x3c242a)
   }
 }
 stitch(body)
 if(underwear)body.name="Boxer briefs"
 root.scale.setScalar(santa?1.02:.91+(i%4)*.032)
 return {root,body,legs,arms,shade,type,i,underwear,cop,p:root.position,angle:i*2.4,timer:0,down:0,mad:0,v:new T.Vector3(),cool:0}
}

// A makeshift bed and a paper cup at the first third-person spawn.
export function bedroll(x,z){
 const bed=group()
 bed.position.set(x-.2,.012,z);bed.rotation.y=.35
 for(const side of [-1,1]){
   part(bed,side*.53,0,0,1.04,.02,1.05,side>0?0x9e714b:0xb48a5d)
   part(bed,side*.82,.013,0,.063,.006,1.05,0x866344)
 }
 const pillow=part(bed,-.83,.09,0,.365,.18,.81,0x6d7d88,round)
 pillow.rotation.y=.14
 for(let i=0;i<4;i++)part(bed,.46+i*.14,.08,.06,.255,.174,.92,0x63333c,round)
 for(const k of [-1,1])part(bed,.676,.09,.06+k*.33,.65,.18,.049,0xd29779,round)
 const cup=group(bed)
 cup.position.set(1.29,0,-.25)
 part(cup,0,.11,0,1,1,1,cream,new T.CylinderGeometry(.103,.079,.216,18,1,true))
 part(cup,0,.11,0,1,1,1,red,new T.CylinderGeometry(.097,.09,.06,18,1,true))
 part(cup,0,.192,0,.096,.004,.096,0x42251c,oval)
}

// A companion has no crowd membership, combat target, tips or quest interactions.
export function companion(){
 const n=person('여자친구',35,0,0)
 n.root.visible=false
 n.root.name='여자친구'
 let destination,phase=0
 n.follow=(player,dt,range,move,waypoint,canSee)=>{
   const d=range(n.p)
   if(!destination||range(destination)>1)destination={x:player.x,z:player.z}
   const goal=canSee?player:waypoint(n.p,destination)
   const speed=d>1.32?Math.min(7.8,(d-1.25)*3.8):0
   n.angle=Math.atan2(goal.x-n.p.x,goal.z-n.p.z)
   move(n.p,Math.sin(n.angle)*speed*dt,Math.cos(n.angle)*speed*dt)
   if(n.animate)n.animate(dt,speed,false)
   else{
     n.root.rotation.y=n.angle
     phase+=dt*speed*2.4
     const swing=Math.sin(phase)*Math.min(.6,speed*.25)
     n.legs.forEach((leg,i)=>{leg.rotation.x=i?swing:-swing;n.arms[i].rotation.x=-leg.rotation.x})
   }
 }
 return n
}
