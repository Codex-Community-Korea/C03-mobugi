import * as T from 'three'
import {streetHero} from './street-hero.js'
import {fitClothes} from './muscles.js'
import {part} from './world.js'
import {pointBone} from './smalltalk.js'
import {santaBeard,santaCoat} from './santa.js'
import {dressResident} from './winter-clothes.js'
import {straightHair,hairMaterial} from './straight-hair.js'

// Optional local game assets. A fresh public checkout retains the procedural cast.
const files=import.meta.glob('./local-cast/*.bin',{query:'?url',import:'default',eager:true})
async function read(key){
 const res=await fetch(files['./local-cast/'+key+'.bin'])
 if(!res.ok)throw Error(key+' '+res.status)
 return new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json()
}
async function prepare(key,motions){
 const {bones,parts,maps}=await read(key)
 const loader=new T.TextureLoader()
 const textures={}
 await Promise.all(Object.entries(maps).map(async ([id,[base,alpha]])=>{
   const map=await loader.loadAsync(base)
   map.colorSpace=T.SRGBColorSpace
   textures[id]={map}
   if(alpha)Object.assign(textures[id],{alphaTest:.36,side:T.DoubleSide})
   if(alpha&&alpha!=='embedded')textures[id].alphaMap=await loader.loadAsync(alpha)
 }))
 const geometry=new T.BufferGeometryLoader()
 const pieces=parts.map(([name,slot,data])=>[name,textures[slot],geometry.parse(data)])
 const clips={}
 for(const [name,json] of Object.entries(motions)){
   const clip=T.AnimationClip.parse(json)
   const pos=clip.tracks.find(t=>t.name==='Hips.position')
   for(let i=1;i<pos.values.length;i+=3)pos.values[i]*=bones[0][2][1]
   clips[name]=clip
 }
 return {bones,pieces,clips,key,haircuts:[]}
}
function uniform(joints,n,santa){
 const head=joints.Head
 const blue=0x102446,white=0xfff6df,red=0xcd1225
 const sphere=new T.SphereGeometry(1,16,10)
 if(n.isPlayer){
   part(head,0,16,4,11.5,9.4,12.5,0xac2134,sphere)
   for(let i=0;i<3;i++)part(head,0,13+i*1.1,4,11.7,1.1,12.9,i===1?0xffd794:0x861626,new T.CylinderGeometry(1,1,1,32))
   part(head,0,25.5,4,3.35,3.35,3.35,white,sphere)
   part(joints.Neck,0,1,1,14,5.5,14,0xbe2132,sphere)
   part(joints.Neck,9,-10,-12,6,24,2.6,0xba1f2f).rotation.z=.24
 }else if(n.woman){
   const {cut,coat,trim}=n.woman
   if(n.cop){
     part(head,0,18.6,1,10.3,5.3,11.8,blue,sphere)
     part(head,0,15.5,10,9.7,1,8.5,0x11121d,sphere)
     part(head,0,18,12.6,1.9,1.9,.6,0xffca4a,sphere)
   }else if(cut==='braid'||n.type==='여자친구'){
     const wool=n.type==='여자친구'?coat:trim
     part(head,0,18.8,2.5,11.4,6.8,13.6,wool,sphere)
     part(head,0,15,2.5,11.8,3.2,14.1,white,new T.CylinderGeometry(.96,1,1,24))
     part(head,0,25.7,2.5,3.2,3.2,3.2,white,sphere)
   }else if(cut==='bob'){
     for(const side of [-1,1])part(head,side*9.3,8,1,2.7,4.8,4.5,trim,sphere)
     part(head,0,10,0,1,1,1,trim,new T.TorusGeometry(9.8,.85,6,20,Math.PI))
   }
 }else if(n.i===3){
   part(head,0,17,4,10.8,8,11.7,0xde324e,sphere)
   part(head,0,25,4,3.4,3.4,3.4,white,sphere)
   part(joints.Neck,0,0,1,15,5,13,0xdf3344,sphere)
 }else if(santa){
   const fabric=new T.LatheGeometry([[0,0],[10.2,0],[10.5,4],[9.6,8],[7,14],[3,19],[0,21]].map(([r,y])=>new T.Vector2(r,y)),24)
   const pos=fabric.attributes.position
   for(let i=0;i<pos.count;i++)pos.setX(i,pos.getX(i)+.031*pos.getY(i)**2)
   fabric.computeVertexNormals()
   part(head,0,14.5,4,1,1,1.14,red,fabric)
   part(head,0,14.8,4,11.4,3,12.4,white,new T.CylinderGeometry(.94,1,1.6,24))
   part(head,13,35,4,3.6,3.6,3.6,white,sphere)
   part(joints.Neck,0,2,2,13,4,12,white,sphere)
   if(n.type==='산타 대장')return santaCoat(joints)
   part(joints.Spine,0,0,0,18,7,14,0x221c20,new T.CylinderGeometry(.95,1,1,28))
   part(joints.Spine,0,0,14,8,6,1.5,0xe8ae3d)
   for(let side of ['Left','Right'])part(joints[side+'Hand'],0,0,0,6,4,5,white,sphere)
 }else if(n.type==='구세군 봉사자'){
   part(head,0,17,4,11,5,12,red,sphere)
   part(head,0,14,12,10,.9,9,blue,sphere)
   part(head,0,17,16,2,2,.6,0xffca4a,sphere)
   part(joints.Neck,0,0,1,15,5,14,white,sphere)
 }else if(n.cop){
   part(head,0,17,4,11,6,12,blue,sphere)
   part(head,0,14,12,10,.9,9,0x11121d,sphere)
   part(head,0,17,16,2,2,.6,0xffca4a,sphere)
 }else if(n.type==='성가대'||n.type==='연인'){
   const wool=n.type==='성가대'?0x117252:n.i%2?red:0xffb643
   part(head,0,17,4,11,9,12,wool,sphere)
   part(head,0,14.5,4,11.3,3.1,12.3,white,new T.CylinderGeometry(1,1,1,20))
   part(head,0,26,4,3.6,3.6,3.6,white,sphere)
   part(joints.Neck,0,0,1,16,6,15,n.type==='성가대'?red:wool,sphere)
 }else if(n.i%2===0){
   part(head,0,17,4,10.8,8,11.7,n.i%4?0x472d25:0x212c38,sphere)
   part(joints.Neck,0,-.9,1,15,5,14,0x8d2020,sphere)
 }
}
function install(n,{bones,pieces,clips,key,haircuts}){
 const rig=new T.Group()
 const joints={},list=[]
 for(const [name,parent,pos,q] of bones){
   const b=new T.Bone()
   b.name=name;b.position.fromArray(pos);b.quaternion.fromArray(q)
   list.push(b);joints[name]=b
   ;(list[parent]||rig).add(b)
 }
 rig.updateMatrixWorld(true)
 const skeleton=new T.Skeleton(list)
 const santa=n.type.includes('산타'),boss=n.type==='산타 대장'
 for(const [name,texture,geo] of pieces){
   if(!n.underwear&&!n.woman&&/Hair/.test(name)&&(santa||n.cop||n.type==='연인'||n.type==='성가대'||n.i===3||n.i%2===0))continue
   const clothes=/Shirt|Hoody|Suit/.test(name)
   if(n.woman&&(clothes||/Shoes|Heels/.test(name)))continue
   const tint=n.isPlayer?0x65cbc5:n.i===3?0xff6581:n.i===7?0xb9d8fd:n.cop?0x4888ef:[0x89b7ee,0xd69b6f,0x6baf9a,0xf3d7b8][n.i%4]
   const straight=n.woman?.straight&&/Hair/.test(name)
   const mat=straight?hairMaterial:new T.MeshStandardMaterial({...texture,roughness:.86,color:clothes?tint:0xffffff})
   if(/Body/.test(name)){
     mat.emissiveMap=texture.map
     mat.emissive.set(0xffdec1)
     mat.emissiveIntensity=.25
   }
   if(n.isPlayer&&/Hoody/.test(name)){
     mat.emissive.set(0x184244)
     mat.emissiveIntensity=.58
   }
   if((santa||n.i===3||n.type==='구세군 봉사자')&&/Hoody/.test(name)){
     mat.color.set(0xffffff)
     mat.onBeforeCompile=shader=>{
       shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         #include <map_fragment>
         float shade = .35 + .95*dot(diffuseColor.rgb,vec3(.3,.6,.1));
         diffuseColor.rgb=vec3(.91,.012,.025)*shade;`)
     }
   }
   if(boss&&/Pants/.test(name)){
     mat.color.set(0xb41221)
     mat.emissive.set(0x860d16)
     mat.emissiveIntensity=.5
   }
   if(key==='kate'&&!straight&&/Hair/.test(name)){
     mat.alphaTest=.24
     mat.color.setHex(0xe2c294)
   }
   if(n.woman&&/Pants/.test(name)){
     mat.color.setHex(n.woman.pants)
     // Tint the winter palette while keeping the weave and folds of the FBX.
     mat.onBeforeCompile=shader=>{
       shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
         vec3 fabric=texture2D(map,vMapUv).rgb;
         diffuseColor.rgb*=.24+4.2*dot(fabric,vec3(.3,.6,.1));`)
     }
   }
   const fitted=n.isPlayer&&/Hoody|Pants/.test(name)
   let geometry=fitted?fitClothes(geo,/Pants/.test(name)):geo
   if(straight){
     const variant=n.i%3
     const padded=['puffer','parka'].includes(n.woman.kind)
     geometry=haircuts[variant+(padded?3:0)]??=straightHair(skeleton,variant,padded)
   }
   const mesh=new T.SkinnedMesh(geometry,mat)
   if((n.underwear||n.woman)&&/Body/.test(name)){
     // Keep the face and hands. The new feet or boots replace the shoe inserts.
     mesh.geometry=geo.clone()
     mesh.geometry.setIndex(Array.from(geo.index.array).filter(i=>geo.attributes.position.getY(i)>120))
   }
   mesh.name=name;mesh.bind(skeleton,new T.Matrix4())
   mesh.boundingSphere=new T.Sphere(new T.Vector3(0,90,0),160)
   rig.add(mesh)
 }
 if(n.underwear)rig.add(streetHero(skeleton))
 else{
   uniform(joints,n,santa)
   if(n.woman)dressResident(n.woman,rig,null,skeleton)
   if(boss){
     const spare=streetHero(skeleton)
     const suit=rig.children.filter(m=>m.isMesh&&!/Body/.test(m.name))
     rig.traverse(obj=>{if(obj.isMesh&&!obj.isSkinnedMesh)suit.push(obj)})
     santaBeard(joints.Head)
     rig.add(spare)
     n.strip=lost=>{
       spare.visible=lost
       for(const item of suit)item.visible=!lost
     }
     n.strip(false)
   }
 }
 if(boss)rig.scale.set(.0123,.01,.012)
 else rig.scale.setScalar(.01)
 rig.name=n.isPlayer?'Hero-'+key:n.type==='여자친구'?'Companion-'+key:'Mixamo-'+key
 n.joints=joints
 if(n.isPlayer)n.equipRig(joints,rig)
 const mixer=new T.AnimationMixer(rig)
 const actions={}
 for(const [name,clip] of Object.entries(clips)){
   if((name==='busk'&&n.i!==3)||(name==='beg'&&!n.isPlayer)||(name==='dance'&&n.isPlayer))continue
   actions[name]=mixer.clipAction(clip)
 }
 // Mixer bindings can skip unchanged tracks. Restore the base pose before
 // layering procedural jump, crouch or sprint offsets again.
 const layered=['Spine','LeftUpLeg','RightUpLeg','LeftForeArm','RightForeArm','LeftLeg','RightLeg','LeftFoot','RightFoot',
   'Head','Neck','LeftArm','RightArm','LeftHand','RightHand',...(n.isPlayer?['Hips','Spine1']:[])]
   .map(name=>[joints[name],joints[name].quaternion.clone()])
 let hipsY=joints.Hips.position.y
 let state='',current,phase=n.i*.83
 n.danceClip=!!actions.dance
 n.animate=(dt,speed,flee)=>{
   // Turn through the shortest arc, leaving collision and navigation independent.
   const delta=n.angle-n.root.rotation.y
   const turn=Math.atan2(Math.sin(delta),Math.cos(delta))
   n.root.rotation.y+=T.MathUtils.clamp(turn,-dt*(n.isPlayer?19:9),dt*(n.isPlayer?19:9))
   const motion=n.act?.type==='combo'&&!actions.combo?'punch':n.act?.type
   const next=actions[motion]?motion:n.down>0||n.fall?.rise<.69?'fall':n.counter>0?'punch':flee&&n.mad>3.48&&n.mad<=4?'panic':
     n.reaction==='dance'&&actions.dance?'dance':speed>2.5&&actions.run?'run':speed>.1?'walk':'idle'
   if(state!==next){
     const fast=next==='fall'||next==='combo'||(next==='punch'&&n.duelPunch)
     const blend=fast?.07:.17
     if(current)current.fadeOut(blend)
     current=actions[next].reset().play()
     if(state)current.fadeIn(blend)
     state=next
     if(state==='idle')current.time=(n.i*.67)%clips.idle.duration
     if(state==='walk')current.time=(phase/(Math.PI*2))%1*clips.walk.duration
     if(state==='run')current.time=(n.i*.13)%clips.run.duration
     if(state==='dance'&&!n.isPlayer){
       current.time=(n.i%4)*clips.dance.duration/4
       current.timeScale=clips.dance.duration/3.2
     }
   }
   current.paused=state==='fall'||state===motion
   if(state===motion){
     const {elapsed,duration}=n.act
     // The Praying take ends on the ground. Reverse its descent to stand up.
     current.time=state==='beg' ? elapsed<1.2 ? .38+1.55*elapsed :
       elapsed<duration-1.2 ? 2.24+(elapsed-1.2) : .38+1.55*(duration-elapsed)
       : clips[state].duration*elapsed/duration
   }
   if(n.act)n.act.hasMotion=state===motion
   if(state==='fall'){
     const t=1.23-n.down
     current.time=n.fall?.clip??(1.04+Math.min(1,Math.max(0,Math.min(t/.57,n.down/.45)))*1.37)
   }
   if(state==='walk')current.timeScale=Math.min(1.84,speed/1.24)
   if(state==='run')current.timeScale=T.MathUtils.clamp(speed/4,.85,1.5)
   if(state==='punch'){
     if(n.act?.type==='combo'){
       current.time=.48+((n.act.elapsed+.02)%.22)*4
     }else if(n.isPlayer){
       current.paused=true
       const phase=1-n.counter*3
       current.time=n.duelPunch ? .80+phase*.78 : .42+phase*.95
     }else{current.timeScale=2.5;n.counter-=dt}
   }
   if(n.isPlayer)rig.position.z=state==='punch'?n.lunge:0
   for(const [bone,q] of layered)bone.quaternion.copy(q)
   joints.Hips.position.y=hipsY
   mixer.update(dt)
   for(const [bone,q] of layered)q.copy(bone.quaternion)
   hipsY=joints.Hips.position.y
   if(state==='idle'&&n.woman&&!n.hunting){
     // Relax the raised guard of the nervous idle. Conversation and gift
     // gestures can still pose either arm on top of this resting position.
     const yaw=n.root.rotation.y,weight=current.getEffectiveWeight()
     const sway=.075*Math.sin(current.time*2+n.i)
     for(const [side,sign] of [['Left',1],['Right',-1]]){
       pointBone(joints[side+'Arm'],.31*sign,-1,-.12+sway*sign,yaw,weight)
       pointBone(joints[side+'ForeArm'],.1*sign,-1,.25-sway*sign,yaw,weight)
       pointBone(joints[side+'Hand'],0,-1,.07,yaw,weight)
     }
   }
   if(state==='walk'&&speed>2.5){
     phase=current.time/clips.walk.duration*Math.PI*2
     joints.Spine.rotation.x+=.21
     for(const side of ['Left','Right']){
       const stride=Math.sin(phase)*(side==='Left'?1:-1)
       joints[side+'UpLeg'].rotation.x+=stride*.24
       joints[side+'ForeArm'].rotation.z+=(side==='Left'?1:-1)*.38
     }
   }
 }
 n.root.rotation.y=n.angle
 n.body.visible=false
 n.root.add(rig)
 n.animate(0,0,false)
 n.root.scale.setScalar(n.woman ? .94+n.i%4*.016:n.isPlayer?1:boss?1.14:santa?1.06:.965+n.i%4*.026)
}
export async function loadCast(crowd){
 if(!files['./local-cast/motion.bin'])return
 const motions=await read('motion')
 const available=key=>!!files['./local-cast/'+key+'.bin']
 const women=['louise','kate'].filter(available)
 function modelFor(n){
   if(n.woman){
     const casual=!n.cop&&['bob','braid'].includes(n.woman.cut)
     return casual&&women[1]?women[1]:women[0]
   }
   if(n.isPlayer||n.type.includes('산타')||n.type==='구세군 봉사자')return 'david'
   if(n.cop||n.type==='회사원')return 'joe'
   return n.i%2?'david':'brian'
 }
 const groups=new Map()
 for(const n of crowd){
   const key=modelFor(n)
   if(!key||!available(key))continue
   if(!groups.has(key))groups.set(key,[])
   groups.get(key).push(n)
 }
 await Promise.all([...groups].map(async ([key,people])=>{
   const assets=await prepare(key,motions)
   for(const n of people)install(n,assets)
 }))
}
