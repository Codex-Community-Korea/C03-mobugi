import {T,group,part,shadow,scene} from './world.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
const red=0xb21c2b,cream=0xffedcc,dark=0x161a25,gold=0xffbc40
const oval=new T.SphereGeometry(.5,10,7)
const round=new RoundedBoxGeometry(1,1,1,1,.22)
const cloth=new T.MeshLambertMaterial({vertexColors:true})
// Keep articulated joints independent; merge only their rigid pieces.
function stitch(parent){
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
export function person(type,i,x,z){
 const root=group(),body=group(root),legs=[],arms=[]
 root.position.set(x,0,z);shadow(root,0,0,.73)
 const cop=type==='경찰',santa=type.includes('산타'),coat=cop?0x143369:santa?red:[0x246356,0x66263e,0xb77727,0x35405c,0x243143][i%5]
 const trim=cop?gold:santa?cream:[red,gold,0x168267,red,cream][i%5]
 const skin=[0xf1b894,0xcc8e62,0xeab18b][i%3]
 const B=(x,y,z,w,h,d,c,g=oval)=>part(body,x,y,z,w,h,d,c,g)
 // Quilted parka and belt
 B(0,1.13,0,.52,.71,.335,coat,round)
 for(let j=0;j<5;j++)B(0,.89+j*.116,0,.54-j*.006,.21,.355,coat)
 B(0,1.11,.175,.014,.56,.013,0x292432)
 B(0,.94,0,.551,.077,.365,dark,round)
 B(0,.94,.19,.095,.061,.018,gold,round)
 B(0,1.425,0,.45,.173,.421,trim)
 if(!santa&&!cop)B(.154,1.27,.175,.105,.39,.07,trim,round).rotation.z=.15
 B(0,1.627,0,.307,.39,.331,skin)
 B(0,1.666,-.058,.328,.357,.28,0x302123)
 B(0,1.59,.16,.054,.077,.061,skin)
 B(0,1.522,.142,.077,.013,.017,0x843e37)
 for(let s of [-1,1]){
   B(s*.062,1.63,.153,.029,.024,.017,0x211b1a)
   B(s*.066,1.663,.148,.066,.012,.018,0x412824).rotation.z=s*.13
   B(s*.149,1.598,0,.048,.084,.051,skin)
   let leg=group(body);leg.position.set(s*.124,.83,0)
   part(leg,0,-.206,0,.215,.517,.233,dark,oval)
   part(leg,0,-.54,0,.17,.44,.175,dark,round)
   part(leg,0,-.738,.034,.181,.17,.31,0x261b1b,round)
   part(leg,0,-.8,.034,.188,.05,.315,0x111318,round)
   stitch(leg);legs.push(leg)
   let arm=group(body);arm.position.set(s*.298,1.36,0)
   part(arm,0,-.136,0,.193,.426,.208,coat,oval)
   part(arm,0,-.396,.035,.164,.347,.18,coat,round).rotation.x=-.2
   part(arm,0,-.524,.063,.173,.092,.18,trim,round)
   part(arm,0,-.607,.076,.129,.188,.145,dark,oval)
   stitch(arm);arms.push(arm)
 }
 B(0,1.778,0,.362,.253,.375,coat)
 B(0,1.731,0,.363,.105,.392,cop?dark:trim)
 if(cop){
   B(0,1.725,.132,.344,.044,.29,dark)
   B(0,1.79,.181,.065,.069,.025,gold)
 }else if(santa){
   B(.046,1.876,0,.265,.298,.246,red).rotation.z=-.61
   B(.167,1.988,0,.123,.126,.123,cream)
   B(0,1.459,.125,.285,.297,.158,cream)
   for(let s of [-1,1])B(s*.071,1.544,.167,.162,.079,.09,cream).rotation.z=-s*.28
 }else B(0,1.91,0,.105,.115,.105,trim)
 stitch(body)
 root.scale.setScalar(santa?1.02:.91+(i%4)*.032)
 return {root,body,legs,arms,type,i,cop,guard:cop||type==='산타 대장',p:root.position,angle:i*2.4,timer:0,down:0,mad:0,v:new T.Vector3(),cool:0}
}
export function kitten(x,z){
 let o=group();o.position.set(x,0,z);shadow(o,0,0,.58)
 let B=(...a)=>part(o,...a,oval)
 B(0,.26,0,.32,.32,.64,0xe89135);B(0,.48,.27,.42,.4,.37,0xf8a339)
 for(let s of [-1,1]){
 part(o,s*.119,.687,.27,.091,.185,.082,0xf8a339,new T.ConeGeometry(1,1,5));B(s*.105,.51,.46,.055,.06,.02,dark)
 for(let a of [-1,1])B(.1*s,.1,.2*a,.12,.2,.13,cream)}
 B(0,.39,.46,.18,.1,.04,cream);B(0,.49,-.35,.1,.57,.1,0xe89135).rotation.x=-.3
 return o
}
export function prop(name,parent=scene){
 const o=group(parent),B=(x,y,z,w,h,d,c,g=round)=>part(o,x,y,z,w,h,d,c,g)
 if(name==='바게트'){
 part(o,0,0,0,.214,1.22,.228,0xcd782d,oval)
 for(let i=-2;i<=2;i++)part(o,0,i*.189,0,.172,.049,.226-i*i*.011,0xffd680,oval).rotation.z=.28
 }else if(name==='선물'){
 B(0,0,0,.5,.5,.5,red);B(0,0,0,.09,.53,.52,gold);B(0,0,0,.52,.53,.09,gold)
 for(let s of [-1,1])B(s*.09,.3,0,.17,.1,.1,gold).rotation.z=.48*s
 }else if(name==='빈 병'){
 B(0,0,0,.18,.4,.18,0x188858);B(0,.24,0,.09,.17,.09,0x188858);B(0,0,0,.19,.14,.19,cream)
 }else B(0,0,0,.18,.18,.18,0xe8ffff,new T.IcosahedronGeometry(1,1))
 return o
}
export function mitten(cam,s){
 const o=group(cam)
 const sew=(x,y,z,w,h,d,color,geo=round)=>part(o,x*s,y,z,w,h,d,color,geo)
 sew(0,0,.209,.185,.191,.355,0x233338)
 for(let j=0;j<4;j++)sew(0,0,.069+j*.014,.179,.168,.036,0x191d28)
 sew(0,.003,-.04,.167,.15,.187,0x7e2324)
 for(let j=0;j<4;j++){
   const x=(j-1.5)*.039
   sew(x,0,-.113+j*.004,.047,.134-j*.006,.084,0xa2352e)
   sew(x,-.037,-.099,.043,.081,.094,0x7a2727)
 }
 sew(-.083,-.012,-.051,.073,.094,.134,0x9e332c,oval).rotation.y=s*.4
 sew(0,.082,-.027,.118,.006,.008,0xcc8251)
 for(let j=-3;j<=3;j++)sew(j*.014,.082,-.046,.003,.004,.017,0xd39d73)
 stitch(o)
 return o
}
