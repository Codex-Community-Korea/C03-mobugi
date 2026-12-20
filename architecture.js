import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import {plazaEdge,alley} from './layout.js'

export function downtown({scene,city,cars,group,part,sign,block,bulb,shadow,canvasTexture}){
 const brick=canvasTexture(c=>{
   c.fillStyle='#6d6570';c.fillRect(0,0,512,512)
   for(let j=0;j<32;j++)for(let i=-1;i<13;i++){
     let v=120+Math.random()*100
     c.fillStyle='rgb('+v+','+(v*.82)+','+(v*.75)+')'
     c.fillRect(i*43+(j%2)*21.5,j*16,42,15)
   }
 },512)
 brick.wrapS=brick.wrapT=T.RepeatWrapping;brick.repeat.set(1,2);brick.anisotropy=4
 const glass=canvasTexture(c=>{
   const g=c.createLinearGradient(0,0,0,256)
   g.addColorStop(0,'#33263c');g.addColorStop(.25,'#ffcd84');g.addColorStop(.88,'#a34b31');g.addColorStop(1,'#421e28')
   c.fillStyle=g;c.fillRect(0,0,256,256)
   for(let i=0;i<70;i++){
    c.fillStyle='rgba(36,18,32,'+Math.random()*.6+')';c.fillRect(Math.random()*256,130+Math.random()*90,Math.random()*28,90)
   }
   for(let i=0;i<4;i++){c.fillStyle='#fdf1bd';c.fillRect(20+i*60,45,21,5)}
 },256)
 const names=['NOËL','겨울서점','HOTEL','서울극장','BAKERY','우체국','CAFÉ']
 const trim=0x262333,ice=0xcedaf1
 function building(side,i,depth=plazaEdge,along=i*6,label=names[i+3]){
   const b=group(city),a=side*Math.PI/2,id=i+3+side,h=10+(id*7%5)*1.81
   b.rotation.y=a;b.position.set(along*Math.cos(a)-(depth+3)*Math.sin(a),0,-(depth+3)*Math.cos(a)-along*Math.sin(a))
   const B=(...args)=>part(b,...args)
   const facade=B(0,h/2,0,5.995,h,6,[0xdc8c75,0x72829c,0xab694f,0x668288,0xb28f81][id%5])
   facade.material=facade.material.clone();facade.material.map=brick
   B(0,h,0,6.12,.21,6.5,ice)
   B(0,h-.25,3,6,.28,.41,trim)
   B(0,h+.7,0,3,1.4,2,0x4b5361)
   for(let X of [-2.83,2.83])B(X,h/2,3.04,.16,h,.18,0x3b3943)
   for(let j=5.55;j<h-.6;j+=2.64)for(let X of [-1.83,0,1.83]){
    B(X,j,3.03,1.27,1.86,.16,trim)
    const pane=B(X,j,3.12,1.08,1.64,.08,Math.random()<.45?0xffd89a:0x304764,undefined,true)
    pane.material=pane.material.clone();pane.material.map=glass
    B(X,j,3.19,.054,1.7,.1,trim);B(X,j+.31,3.18,1.15,.061,.1,trim)
    B(X,j-.94,3.17,1.5,.12,.49,ice)
    if(id%3===0){
     B(X,j-.34,3.44,1.5,.06,.06,trim)
     for(let k=-3;k<=3;k++)B(X+k*.23,j-.65,3.44,.032,.6,.032,trim)
    }
   }
   for(let X of [-1.82,0,1.82]){
    B(X,1.47,3.1,1.82,2.94,.18,trim)
    const win=B(X,1.5,3.2,1.68,2.53,.07,0xffffff,undefined,true)
    win.material=win.material.clone();win.material.map=glass
    B(X,2.25,3.27,1.78,.06,.06,trim)
    B(X,.24,3.23,1.81,.39,.2,trim)
   }
   B(.55,1.27,3.33,.046,.56,.08,ice)
   B(0,3.42,3.17,5.98,1,.35,id%2?0x102e38:0x5b152b)
   sign(b,label,0,3.46,3.38,3.3)
   for(let Y of [3.95,2.95])B(0,Y,3.37,5.98,.026,.044,0xffb353,undefined,true)
   if(id%2){
    const neon=id%4===1?'#ff536d':'#56e9ff'
    B(-2.31,6.25,3.61,.89,4.3,.37,0x190d20)
    for(let k=0;k<3;k++)sign(b,['노래방','명동길','극장가','다방엔'][(i+3)%4][k],-2.31,7.46-k*1.18,3.82,3.87,neon)
    for(let X of [-2.72,-1.9])B(X,6.25,3.81,.033,4.24,.03,new T.Color(neon).getHex(),undefined,true)
   }
 }
 for(let side=0;side<4;side++)for(let i=-3;i<=3;i++){
   if(side===3&&Math.abs(i)===2)continue
   building(side,i)
 }
 // Two openings onto the same little shopping street behind the east block.
 const lane=(alley.back+alley.edge)/2
 const shops=['별빛 우체국','꽃집','한밤 제과점','겨울 사진관','선물 상점']
 for(let i=-2;i<=2;i++)building(3,i,alley.edge,i*6,shops[i+2])
 building(0,0,alley.outer,lane,'별빛 다방')
 building(2,2,alley.outer,-lane,'책방 온기')
 // Light the exposed sides and backs of the original buildings.
 function shopWindow(x,z,yaw,color){
   const wall=group(city)
   wall.position.set(x,0,z);wall.rotation.y=yaw
   const panel=(...args)=>part(wall,...args)
   panel(0,.22,.06,5.98,.44,.12,trim)
   for(const y of [1.56,5.22,7.95])for(const X of [-1.82,0,1.82]){
     panel(X,y,.08,1.52,2.06,.16,trim)
     const pane=panel(X,y,.17,1.36,1.88,.06,0xffe2b2,undefined,true)
     pane.material=pane.material.clone();pane.material.map=glass
     panel(X,y,.23,.055,1.93,.08,trim)
     panel(X,y+.39,.23,1.42,.05,.08,trim)
     panel(X,y-1,.21,1.66,.09,.39,ice)
   }
   for(let i=-6;i<=6;i++){
     panel(i*.45,3.1,.43,.45,.12,.99,i%2?color:0xffedc7).rotation.x=.32
     panel(i*.45,2.84,.89,.45,.25,.08,i%2?color:0xffedc7)
     bulb(x+Math.cos(yaw)*i*.45+Math.sin(yaw)*.84,2.66,z-Math.sin(yaw)*i*.45+Math.cos(yaw)*.84,0xffbd56,.054)
   }
 }
 for(const z of [-6,0,6])shopWindow(alley.back,z,Math.PI/2,z?0x8f2439:0x165944)
 for(const side of [-1,1]){
   const z=side*(alley.inner+alley.outer)/2
   shopWindow(plazaEdge+3,side*alley.inner,side>0?0:Math.PI,0x165944)
   shopWindow(plazaEdge+3,side*alley.outer,side>0?Math.PI:0,0x8f2439)
   // A hanging sign leaves the full width of each entrance walkable.
   const gate=group(city)
   gate.position.set(plazaEdge,0,z);gate.rotation.y=-Math.PI/2
   part(gate,0,4.7,0,6.5,.13,.13,trim)
   for(const s of [-1,1])part(gate,s*1.29,4.42,0,.05,.65,.05,trim)
   part(gate,0,4,0,3.56,.96,.14,0xffbf63,undefined,true)
   part(gate,0,4,0,3.48,.88,.17,0x512038)
   sign(gate,'✦  별빛 골목  ✦',0,4,.1,3.26)
   sign(gate,'서울광장',0,4,-.1,3.26).rotation.y=Math.PI
 }
 // Distant office towers with lit floors.
 for(let i=0;i<36;i++){
   const a=i*2.4,r=(Math.cos(a)>.8?44:36)+i%6*3,h=16+(i*7%19),x=r*Math.cos(a),z=r*Math.sin(a)
   const tower=group(city);tower.position.set(x,0,z);tower.rotation.y=-a
   part(tower,0,h/2,0,7,h,7,0x15223b)
   for(let k=10;k<h;k+=1.3)for(let j=-2;j<=2;j++)
    if(Math.random()<.57)part(tower,-3.51,k,j*1.25,.05,.5,.92,j%2?0xffbe71:0x9accff,undefined,true)
   bulb(x,h+.2,z,0xff2747,.14)
 }
 const round=new RoundedBoxGeometry(1,1,1,2,.18),wheel=new T.CylinderGeometry(1,1,1,18)
 for(let [x,z,yaw,col] of [[7.2,12.5,-1.57,0x741e2a],[-8,14,1.57,0x11202d],[-12.8,-3,0,0x586572],[13.4,1,3.14,0x151e2b],[6,-13,1.57,0xb67224]]){
   cars.push({x,z,yaw})
   let car=group(city);car.position.set(x,0,z);car.rotation.y=yaw
   let C=(...args)=>part(car,...args)
   shadow(scene,x,z,2.35)
   for(let k of [-1.24,0,1.24])block(x+Math.sin(yaw)*k,z+Math.cos(yaw)*k,1.02,1.535)
   C(0,.64,0,1.89,.73,4.41,col,round)
   C(0,1.05,-.16,1.67,.88,2.67,0x0d1b27,round)
   C(0,1.48,-.2,1.61,.11,2.08,ice,round)
   C(0,1.005,1.61,1.68,.034,.78,ice,round)
   C(0,.56,2.22,1,.25,.045,trim)
   C(0,.47,2.26,.46,.14,.035,ice)
   for(let s of [-1,1]){
    C(s*.66,.74,2.18,.43,.125,.08,0xe8fdff,round,true)
    C(s*.62,.77,-2.19,.51,.15,.06,0xff1636,round,true)
    C(s*.835,1.2,-.2,.045,.55,.11,col)
    C(s*.96,1.06,.81,.24,.14,.2,col,round)
    for(let k of [-1.39,1.39]){
      C(s*.91,.369,k,.37,.19,.37,0x0a0c11,wheel).rotation.z=1.57
      C(s*1.01,.369,k,.212,.026,.212,0x9097a2,wheel).rotation.z=1.57
    }
   }
 }
}
