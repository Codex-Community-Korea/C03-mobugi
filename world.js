import {market} from './holiday.js'
import { street } from './street.js'
import { downtown } from './architecture.js'
import {alley,plazaEdge} from './layout.js'
import * as T from 'three'
export {T}
export const scene=new T.Scene(), cam=new T.PerspectiveCamera(66,1,.035,130), renderer=new T.WebGLRenderer({antialias:true})
document.body.prepend(renderer.domElement)
scene.add(cam)
cam.rotation.order='YXZ'
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight)}
onresize()
scene.background=new T.Color(0x091830)
scene.fog=new T.FogExp2(0x263858,.027)
scene.add(new T.HemisphereLight(0xb9d4ff,0x817b99,1.07))
const sun=new T.DirectionalLight(0xc1dbff,1.45)
sun.position.set(-8,16,-8);scene.add(sun)
export const group=(parent=scene)=>{let o=new T.Group();parent.add(o);return o}
const cube=new T.BoxGeometry(),cone=new T.ConeGeometry(1,1,10),ball=new T.IcosahedronGeometry(1,0),mats=new Map()
export function part(parent,x,y,z,w,h,d,color,geo=cube,lit=false){
 let key=color+':'+lit
 if(!mats.has(key))mats.set(key,lit?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color}))
 const m=new T.Mesh(geo,mats.get(key))
 parent.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
}
const city=group(),box=(...args)=>part(city,...args),gold=0xffcb62,white=0xe6efff,wood=0x673934,red=0xb51e35,green=0x125049
export const obstacles=[],cars=[]
function block(x,z,r,height,cameraHeight=height){obstacles.push({x,z,r,height,cameraHeight})}
function canvasTexture(draw,w=128,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}
const glow=canvasTexture(c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.19,'#ffffff88');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
const lights=[],colors=[],treeLights=[],treeColors=[]
// Clip overhead wires between the player and camera, including their glow.
const strands=group(city),wireCut=new T.Plane(new T.Vector3(0,1,0),100)
renderer.localClippingEnabled=true
export function clearWires(player){
 cam.getWorldDirection(wireCut.normal)
 wireCut.constant=-wireCut.normal.dot(player)+.3
}
function bulb(x,y,z,col=gold,r=.075,parent=city){
 part(parent,x,y,z,r,r,r,col,ball,true)
 lights.push(x,y,z);colors.push(...new T.Color(col).toArray())
}
export function shadow(parent,x,z,r){
 let s=new T.Mesh(new T.PlaneGeometry(r*3,r*2),new T.MeshBasicMaterial({map:glow,color:0x010413,transparent:true,opacity:.94,depthWrite:false}))
 s.rotation.x=-Math.PI/2;s.position.set(x,.023,z);parent.add(s);return s
}
export function sign(parent,text,x,y,z,size=2,color='#ffe2a3'){
 let map=canvasTexture(c=>{c.fillStyle=color;c.textAlign='center';c.font='bold 76px system-ui';c.fillText(text,256,90,490)},512,128)
 let m=new T.Mesh(new T.PlaneGeometry(size,size/4),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 m.position.set(x,y,z);parent.add(m);return m
}
street(scene)
const plazaLight=new T.PointLight(0xffac5a,64,14)
plazaLight.position.set(0,4,2);scene.add(plazaLight)
for(let x of [-5,5]){
 const lamp=new T.PointLight(0xffbc7b,46,10)
 lamp.position.set(x,3.6,12);scene.add(lamp)
}
const treeLamps=group()
function pine(x,z,h,main=false){
 let k=h/10
 block(x,z,main?2.65:k*2.5,undefined,h*1.15);shadow(scene,x,z,k*4)
 box(x,h*.1,z,k,h*.2,k,wood)
 for(let j=0;j<5;j++){
 let y=1+j*1.36,r=3.3-j*.5
 box(x,(y+1.8)*k,z,r*k,3.6*k,r*k,j%2?0x06352c:0x092f26,cone)
 const count=main?94:24
 for(let l=0;l<count;l++){
  let a=l*2.4,b=(l%9)*.21,R=r*(1-b/3.6),w=(.17+Math.random()*.145)*k
  let X=x+Math.cos(a)*R*k,Z=z+Math.sin(a)*R*k,Y=(y+b+.16)*k
  let branch=box(X,Y,Z,w,w*2.9,w, l%2?0x0b4b39:0x165842,cone)
  branch.rotation.set(0,-a,-.95,'YXZ')
  if(l%4===0)box(X,Y+.16*k,Z,w*.86,w*2.4,w*.86,white,cone).rotation.copy(branch.rotation)
 }
 }
 if(!main)return
 for(let i=0;i<510;i++){
 let y=1.14+i*.0161,a=i*.124,level=Math.min(4,Math.floor((y-1)/1.36)),r=(3.3-level*.5)*(1-(y-1-level*1.36)/3.6)+.53
 let X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r
 if(i%7===0)box(X,y,Z,.19,.22,.19,i%2?red:gold,ball)
 else {
   treeLights.push(X,y,Z)
   treeColors.push(...new T.Color(i%9===0?0xff3726:0xffdf87).toArray())
 }
 }
 let shape=new T.Shape()
 for(let i=0;i<10;i++){let a=i*Math.PI/5,r=i%2?.39:.93;shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
 shape.closePath()
 part(treeLamps,x,10.35,z,1,1,1,0xffe099,new T.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false}),true)

}
pine(0,0,10,true)
for(let i of [-1,1])for(let j of [-1,1]){
 pine(i*16,j*15,6);pine(i*13,j*17,4);pine(i*17,j*(i>0?8:11),5)
}
downtown({scene,city,cars,group,part,sign,block,bulb,shadow,canvasTexture})
market({city,part,group,sign,block,bulb})
for(let x of [-5,5])for(let z of [-14,-5,5,14]){
 block(x,z,.26,undefined,4.75);box(x,1.9,z,.14,3.8,.14,0x20253b);box(x,.4,z,.36,.8,.36,0x24354a)
 box(x,3.9,z,.52,.78,.52,0xffdc85,cube,true);box(x,4.5,z,.55,.45,.55,0x252841,cone)
 bulb(x,3.9,z)
 box(x,2.93,z,.48,.65,.48,green,ball);box(x,2.85,z,.57,.2,.57,red)
}
function strand(x,z,X,Z,y,sag){
 let n=Math.ceil(Math.hypot(X-x,Z-z)*3),last
 for(let i=0;i<=n;i++){
 let t=i/n,v=new T.Vector3(x+(X-x)*t,y-sag*4*t*(1-t),z+(Z-z)*t)
 if(last){let m=last.clone().lerp(v,.5);part(strands,...m.toArray(),.024,.024,last.distanceTo(v),wood).lookAt(v)}
 if(i%2===0)bulb(v.x,v.y-.09,v.z,i%6?0xffe5a2:0xff795a,.084,strands)
 last=v
 }}
for(let i of [-1,1]){
 strand(i*19,14,i*1,0,10,3.8);strand(i*19,-14,i*1,0,10,3.8)
 strand(i*5,-14,i*5,-5,4.3,.6);strand(i*5,5,i*5,14,4.3,.6)
 strand(-19,i*13,19,i*13,10,3)
 strand(plazaEdge+3,i*alley.inner,plazaEdge+3,i*alley.outer,4.7,.72)
}
for(let z=-12;z<=12;z+=4)strand(alley.back,z,alley.edge,z,4.9,.83)
box(-20,26,-44,2.3,2.3,2.3,0xfff2cb,new T.SphereGeometry(1,32,16),true).material.fog=false
const aura=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,opacity:.45,depthWrite:false}))
aura.scale.setScalar(23);aura.position.set(-20,26,-44);scene.add(aura)
for(let x of [-5,5])for(let z of [-14,-5,5,14]){
 const haze=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffac58,blending:T.AdditiveBlending,opacity:.58,depthWrite:false}))
 haze.position.set(x,3.9,z);haze.scale.setScalar(3.4);scene.add(haze)
 for(let i of [-1,1])for(let j of [-1,1])box(x+i*.256,3.9,z+j*.256,.035,.82,.035,0x131829)
}
// Batch the static city by geometry and shading.
city.updateMatrixWorld()
const batches=new Map()
city.traverse(m=>{if(!m.isMesh||m.material.transparent)return
 let id=m.geometry.uuid+m.material.type+(m.material.map?.uuid||"")+(m.parent===strands?"wire":"")
 if(!batches.has(id))batches.set(id,[])
 batches.get(id).push(m)})
for(let ms of batches.values()){
 let mat=ms[0].material.clone();mat.color.set(0xffffff)
 if(ms[0].parent===strands)mat.clippingPlanes=[wireCut]
 let mesh=new T.InstancedMesh(ms[0].geometry,mat,ms.length)
 ms.forEach((m,i)=>{mesh.setMatrixAt(i,m.matrixWorld);mesh.setColorAt(i,m.material.color);m.removeFromParent()})
 scene.add(mesh)
}
function points(pos,opts){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 let p=new T.Points(geo,new T.PointsMaterial({transparent:true,depthWrite:false,...opts}));scene.add(p);return p
}
// Draw the tree separately so turning it on leaves street lights untouched.
const treeGlow=points(treeLights,{size:1.07,map:glow,vertexColors:true,blending:T.AdditiveBlending,opacity:.5})
treeGlow.geometry.setAttribute('color',new T.Float32BufferAttribute(treeColors,3))
const bulbs=new T.InstancedMesh(ball,new T.MeshBasicMaterial(),treeLights.length/3)
for(let i=0;i<treeLights.length;i+=3){
 const m=new T.Matrix4().makeScale(.066,.066,.066)
 m.setPosition(...treeLights.slice(i,i+3))
 bulbs.setMatrixAt(i/3,m)
 bulbs.setColorAt(i/3,new T.Color().fromArray(treeColors,i))
}
scene.add(bulbs)
export function lightTree(fraction){
 const count=Math.floor(treeLights.length/3*fraction)
 bulbs.count=count
 treeGlow.geometry.setDrawRange(0,count)
 treeLamps.visible=fraction>=1
 plazaLight.intensity=24+40*fraction
}
lightTree(0)
export const halos=points(lights,{size:1.24,map:glow,vertexColors:true,blending:T.AdditiveBlending,opacity:.54})
halos.material.clippingPlanes=[wireCut]
halos.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
const snow=points(Array.from({length:13200},(_,i)=>i%3===1?Math.random()*22:Math.random()*(i%3?46:alley.edge+26)-23),{size:.095,map:glow})
export function weather(dt,t){
 let p=snow.geometry.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,(p.getY(i)-dt*(.65+i%4*.29)+22)%22)
 p.needsUpdate=true;snow.position.x=Math.sin(t)*.45
 halos.material.size=1.04+.13*Math.sin(t*2)
}
const fireworks=[]
export function celebrate(dt){
 for(let f of fireworks){
 f.age+=dt
 let p=f.star.geometry.attributes.position
 for(let i=0;i<p.count;i++){
 const a=f.v[i],k=f.age
 p.setXYZ(i,a.x*k,a.y*k-2*k*k,a.z*k)
 }
 p.needsUpdate=true;f.star.material.opacity=Math.max(0,1-f.age/1.9)
 if(f.age>2)f.star.visible=false
 }
}
export function burst(){
 for(let i=0;i<10;i++){
 let star=points(Array(216).fill(0),{size:.31,color:[0xffdd79,0xff587a,0x85fff8][i%3],blending:T.AdditiveBlending})
 star.position.set(13*Math.cos(i*2.4),8+i%4*2,13*Math.sin(i*2.4));star.frustumCulled=false
 fireworks.push({age:0,star,v:Array.from({length:72},()=>new T.Vector3().randomDirection().multiplyScalar(2+Math.random()*3))})
 }
}
