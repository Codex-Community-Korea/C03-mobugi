import { street } from './street.js'
import { downtown } from './architecture.js'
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
export const obstacles=[],shops=[]
function block(x,z,r){obstacles.push({x,z,r})}
function canvasTexture(draw,w=128,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map
}
const glow=canvasTexture(c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'white');g.addColorStop(.19,'#ffffff88');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)})
const lights=[],colors=[]
function bulb(x,y,z,col=gold,r=.075){
 box(x,y,z,r,r,r,col,ball,true)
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
function pine(x,z,h,main=false){
 let k=h/10
 block(x,z,main?2.65:k*2.5);shadow(scene,x,z,k*4)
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
 else bulb(X,y,Z,i%9===0?0xff3726:0xffdf87,.063)
 }
 let shape=new T.Shape()
 for(let i=0;i<10;i++){let a=i*Math.PI/5,r=i%2?.39:.93;shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}
 shape.closePath()
 box(x,10.35,z,1,1,1,0xffe099,new T.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false}),true)
 for(let i=0;i<16;i++){let X=Math.sin(i*2.4)*3,Z=Math.cos(i*2.4)*3
 box(X,.36,Z,.76,.72,.76,i%2?red:green);box(X,.37,Z,.13,.75,.78,gold);box(X,.38,Z,.78,.76,.13,gold)}
}
pine(0,0,10,true)
for(let i of [-1,1])for(let j of [-1,1]){
 pine(i*16,j*15,6);pine(i*13,j*17,4);pine(i*17,j*11,5)
}
downtown({scene,city,group,part,sign,block,bulb,shadow,canvasTexture})
const steam=[]
const mug=new T.CylinderGeometry(.086,.063,.2,10)
const pastry=new T.SphereGeometry(1,10,6)
for(let i of [-1,1])for(let j of [-1,1]){
 const x=i*8,z=j*7,name=i<0?(j>0?'붕어빵':'선물 가게'):(j>0?'핫초코':'고양이 간식')
 shops.push({x,z,name,price:j>0?300:500})
 block(x,z,1.86);shadow(scene,x,z,3)
 box(x,.56,z,4,1.1,2,0x27171b)
 for(let k=-9;k<=9;k++)box(x+k*.21,.56,z,.198,1.07,2.04,k%3?0x79432d:0x583020)
 for(let k of [-1,1]){
   box(x,1.88,z+k*.33,3.5,.065,.31,wood)
   for(let l=-6;l<=6;l++){
     box(x+l*.227,2.02,z+k*.35,.112,.24,.112,[0x203e34,0x7d1921,0x923a27][(l+6)%3])
     box(x+l*.227,2.166,z+k*.35,.054,.066,.058,0x1e2025)
     box(x+l*.227,2.03,z+k*.35,.115,.067,.115,0xffd593)
   }
   const X=x+1.28*k
   box(X,1.77,z+k*.97,.83,1.14,.065,0xa16432)
   box(X,1.77,z+k*1.016,.766,1.08,.04,0x102022)
   for(let [y,label] of [[2.08,'✦ MENU ✦'],[1.81,name],[1.49,j>0?'₩ 300':'₩ 500']]){
     const board=sign(scene,label,X,y,z+k*1.05,y===2.08?.76:1)
     if(k<0)board.rotation.y=Math.PI
   }
   for(let l=-3;l<=3;l++){
    const px=x+l*.31-.19*k
    if(i<0&&j>0)box(px,1.337,z+k*.88,.148,.087,.069,0xf8a950,pastry).rotation.z=.31
    else if(j>0){
     box(px,1.33,z+k*.91,1,1,1,red,mug)
     box(px,1.44,z+k*.91,.086,.025,.086,0xffedcf,pastry)
    }else{
     box(px,1.37,z+k*.89,.23,.26,.24,l%2?green:red)
     box(px,1.37,z+k*.89,.035,.266,.25,gold)
    }
   }
   if(j>0)for(let n=0;n<9;n++){
    const puff=new T.Sprite(new T.SpriteMaterial({map:glow,opacity:.2,transparent:true,depthWrite:false}))
    scene.add(puff);steam.push({puff,x:x+k*(n%3)*.31,z:z+k*.91,phase:n*.273})
   }
 }
 for(let k of [-1,1]){
 box(x+k*1.8,1.7,z,.19,3.4,1.85,wood)
 box(x,1.16,z+k,4.2,.14,.55,0xb77645)
 box(x,3,z+k,4.36,.66,.17,green)
 let s=sign(scene,name,x,3,z+k*1.105,2.54);if(k<0)s.rotation.y=Math.PI
 for(let l=-8;l<=8;l++)bulb(x+l*.25,2.59,z+k*1.12)
 }
 box(x,2,z,3.7,2,.15,0xffb552,cube,true)
 for(let l=0;l<14;l++)box(x+l*.32-2.08,3.52,z,.32,.45,2.8,l%2?white:red)
 box(x,3.81,z,4.55,.18,2.85,white)

}
for(let x of [-5,5])for(let z of [-14,-5,5,14]){
 block(x,z,.26);box(x,1.9,z,.14,3.8,.14,0x20253b);box(x,.4,z,.36,.8,.36,0x24354a)
 box(x,3.9,z,.52,.78,.52,0xffdc85,cube,true);box(x,4.5,z,.55,.45,.55,0x252841,cone)
 bulb(x,3.9,z)
 box(x,2.93,z,.48,.65,.48,green,ball);box(x,2.85,z,.57,.2,.57,red)
}
function strand(x,z,X,Z,y,sag){
 let n=Math.ceil(Math.hypot(X-x,Z-z)*3),last
 for(let i=0;i<=n;i++){
 let t=i/n,v=new T.Vector3(x+(X-x)*t,y-sag*4*t*(1-t),z+(Z-z)*t)
 if(last){let m=last.clone().lerp(v,.5);box(...m.toArray(),.024,.024,last.distanceTo(v),wood).lookAt(v)}
 if(i%2===0)bulb(v.x,v.y-.09,v.z,i%6?0xffe5a2:0xff795a,.084)
 last=v
 }}
for(let i of [-1,1]){
 strand(i*19,14,i*1,0,10,3.8);strand(i*19,-14,i*1,0,10,3.8)
 strand(i*5,-14,i*5,-5,4.3,.6);strand(i*5,5,i*5,14,4.3,.6)
 strand(-19,i*13,19,i*13,10,3)
}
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
 let id=m.geometry.uuid+m.material.type+(m.material.map?.uuid||"")
 if(!batches.has(id))batches.set(id,[])
 batches.get(id).push(m)})
for(let ms of batches.values()){
 let mat=ms[0].material.clone();mat.color.set(0xffffff)
 let mesh=new T.InstancedMesh(ms[0].geometry,mat,ms.length)
 ms.forEach((m,i)=>{mesh.setMatrixAt(i,m.matrixWorld);mesh.setColorAt(i,m.material.color);m.removeFromParent()})
 scene.add(mesh)
}
function points(pos,opts){
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 let p=new T.Points(geo,new T.PointsMaterial({transparent:true,depthWrite:false,...opts}));scene.add(p);return p
}
export const halos=points(lights,{size:1.24,map:glow,vertexColors:true,blending:T.AdditiveBlending,opacity:.54})
halos.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
const snow=points(Array.from({length:10500},(_,i)=>i%3===1?Math.random()*22:Math.random()*46-23),{size:.095,map:glow})
export function weather(dt,t){
 for(let {puff,x,z,phase} of steam){
  const u=(t*.61+phase)%1
  puff.position.set(x+u*.19+Math.sin(t*3+phase)*.05,1.44+u*.91,z)
  puff.scale.set(.18+u*.5,.33+u*.45,1);puff.material.opacity=.32*(1-u)
 }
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
