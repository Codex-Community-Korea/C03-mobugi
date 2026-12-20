import {T,part,group} from './world.js'
import {outfitAt} from './rules.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const oval=new T.SphereGeometry(1,20,12)
const round=new RoundedBoxGeometry(1,1,1,2,.18)
const tube=new T.CylinderGeometry(1,1,1,32)
const cream=0xfff1ca,gold=0xffbc37,red=0xc51c3a,night=0x122648
const colors=[night,0x26b9ab,red,night,0x472271,0x482776]
const shape=new T.Shape()
for(let i=0;i<10;i++){
  const a=i*Math.PI/5,r=i%2?.43:1
  shape[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)
}
shape.closePath()
const star=new T.ExtrudeGeometry(shape,{depth:.11,bevelEnabled:false})

// Metres for both rigs. Each accessory follows the corresponding animated joint.
function mount(parent,height,rig){
  const node=group(parent)
  node.scale.setScalar(rig?100:1)
  node.position.y=rig?0:height
  return node
}
function regalia(head,chest,rig){
  const hat=group(head),crown=group(head),scarf=group(chest),cape=group(chest)
  const r=rig?.115:.184,top=rig?.197:.18
  part(hat,0,top,0,r,.11,r,red,oval)
  part(hat,0,top-.028,0,r*1.04,.047,r*1.04,cream,tube)
  part(hat,0,top+.108,0,.042,.042,.042,cream,oval)
  part(crown,0,top+.018,0,r,.077,r,gold,tube)
  part(crown,0,top-.016,0,r*1.04,.018,r*1.04,cream,tube)
  const spike=new T.ConeGeometry(.044,.115,5)
  for(let i=0;i<8;i++){
    const angle=i*Math.PI/4,x=Math.sin(angle)*r,z=Math.cos(angle)*r
    part(crown,x,top+.094,z,1,1,1,gold,spike)
    part(crown,x,top+.15,z,.016,.016,.016,cream,oval,true)
    part(crown,x,top+.022,z,.021,.023,.021,i%2?0x19ded6:red,oval,true)
  }
  for(const s of [-1,1]){
    part(scarf,0,.119+s*.029,0,.197,.055,.19,s<0?0x932339:red,oval)
    part(cape,s*.194,.073,-.024,.126,.049,.172,gold,oval)
    part(cape,s*.188,.099,-.022,.11,.039,.144,cream,oval)
  }
  part(scarf,-.126,-.038,.16,.085,.31,.04,red,round).rotation.z=-.22
  part(scarf,-.151,-.15,.16,.09,.025,.044,cream,round).rotation.z=-.22
  part(cape,0,.093,.164,.055,.055,.055,gold,star,true)
  // Flared velvet with a pleated hem, two gold borders and a raised star.
  const cloth=new T.PlaneGeometry(1,1,36,32)
  const pos=cloth.attributes.position,colors=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),t=.5-pos.getY(i)
    const fold=Math.cos(x*8*Math.PI)
    pos.setXYZ(i,x*(.51+.29*t),.105-.96*t+.024*t*fold,
      -.183-.185*t-.034*fold*(.2+t)+x*x*.18)
    const border=Math.min(.5-Math.abs(x),1-t)
    colors.push(...new T.Color(border<.04||Math.abs(border-.084)<.012?gold:0x992043).toArray())
  }
  cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  cloth.computeVertexNormals()
  const velvet=new T.Mesh(cloth,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.66}))
  velvet.name="Embroidered cape"
  cape.add(velvet)
  const crest=part(cape,0,-.31,-.295,.131,.131,.131,gold,star,true)
  crest.rotation.set(-.18,Math.PI,0)
  return (level,t,speed)=>{
    hat.visible=level===2
    scarf.visible=level===2
    cape.visible=level>=3
    cape.rotation.x=.03*Math.sin(3*t)+.043*speed
    crown.visible=level>=4
  }
}

// Fallback clothing uses the same pivots as the untextured character's arms and legs.
function streetClothes(hero){
  const suit=group(hero.body),parts=[suit]
  const hoodie=new T.MeshLambertMaterial()
  const fabric=(parent,x,y,z,w,h,d)=>{part(parent,x,y,z,w,h,d,night,round).material=hoodie}
  fabric(suit,0,1.177,0,.51,.68,.37)
  part(suit,0,.87,0,.47,.23,.36,night,round)
  part(suit,0,1.16,.19,.012,.55,.012,cream)
  part(suit,0,1.393,-.131,.245,.143,.132,night,oval)
  for(const i of [0,1]){
    const arm=group(hero.arms[i]),leg=group(hero.legs[i])
    parts.push(arm,leg)
    fabric(arm,0,-.215,.022,.191,.59,.232)
    part(arm,0,-.5,.055,.193,.062,.209,cream,round)
    part(leg,0,-.326,0,.23,.859,.29,night,round)
    part(leg,0,-.747,.045,.2,.162,.332,cream,round)
  }
  return (level,color)=>{
    suit.children[0].material.color.setHex(color)
    for(const item of parts)item.visible=level>0
  }
}

export function wardrobe(hero,pack,rig){
  const j=hero.joints
  const chest=mount(j?.Spine2||hero.body,1.32,rig)
  const head=mount(j?.Head||hero.body,1.63,rig)
  if(rig)head.position.z=3.5
  const accessories=regalia(head,chest,rig)
  const basic=!rig&&hero.underwear?streetClothes(hero):null
  const fitted=rig?.children.filter(o=>/Hoody|Sneakers|Pants/.test(o.name))||[]
  const body=rig?.getObjectByName('Boxer briefs')
  const jacket=fitted.find(o=>/Hoody/.test(o.name))
  const originalMap=jacket?.material.map
  const pieces={berry:group(head),ice:group(head),forest:group(head),santa:group(head)}
  const radius=rig?.116:.185,top=rig?.197:.18
  const dyes={berry:0xff81ac,ice:0x82ceff,forest:0x148558,santa:0xf01420}
  for(const side of [-1,1]){
    part(pieces.berry,side*radius,.06,0,.047,.076,.069,0xff93b8,oval)
    part(pieces.berry,side*radius,.06,0,.053,.052,.052,cream,oval)
    const horn=group(pieces.forest)
    horn.position.set(side*radius*.65,top,0)
    horn.rotation.z=-side*.32
    part(horn,0,.095,0,.024,.143,.025,0xae6e3c,oval)
    for(const sign of [-1,1])part(horn,sign*.032,.112+sign*.031,0,.019,.078,.018,0xc38645,oval).rotation.z=-sign*.6
  }
  part(pieces.berry,0,top,0,radius,.086,radius,0xea739c,oval)
  part(pieces.forest,0,top,0,radius,.081,radius,dyes.forest,oval)
  part(pieces.ice,0,top,0,radius,.087,radius,cream,oval)
  part(pieces.ice,0,top+.12,0,.049,.049,.049,dyes.ice,oval)
  part(pieces.ice,0,top-.016,0,radius*1.04,.051,radius*1.03,dyes.ice,tube)
  const hat=pieces.santa
  part(hat,0,top+.093,0,radius,.155,radius,red,new T.ConeGeometry(1,2,24)).rotation.z=-.23
  part(hat,0,top-.021,0,radius*1.1,.061,radius*1.1,cream,tube)
  part(hat,.049,top+.234,0,.048,.048,.048,cream,oval)
  const trim=group(chest)
  part(trim,0,.12,0,.205,.065,.198,cream,oval)
  part(trim,0,-.26,0,.249,.07,.183,0x281a29,tube)
  part(trim,0,-.26,.18,.09,.063,.02,gold,round)
  const bag=group(chest)
  part(bag,0,-.17,-.27,.32,.384,.23,0xa92a36,oval)
  part(bag,.036,.205,-.273,.134,.098,.128,red,oval)
  part(bag,0,.114,-.27,.11,.042,.12,gold,tube)
  part(bag,0,-.15,-.51,.086,.086,.064,gold,star,true)
  let previous,t=0
  return (aura,dt,speed)=>{
    const outfit=hero.delivering?'santa':hero.outfit||'auto'
    const level=outfit==='auto'?outfitAt(aura):1
    const color=dyes[outfit]??colors[level]
    t+=dt
    accessories(level,t,speed)
    if(previous===level+outfit)return
    previous=level+outfit
    for(const [id,node] of Object.entries(pieces))node.visible=outfit===id
    bag.visible=trim.visible=hero.delivering===true
    basic?.(level,color)
    if(pack)pack.visible=level<3&&!hero.delivering
    for(const part of j?.Head.children||[])if(part.isMesh)part.visible=level<2&&outfit==='auto'
    if(body)body.visible=level===0
    for(const o of fitted)o.visible=!hero.underwear||level>0
    if(jacket){
      jacket.material.map=outfit==='auto'?originalMap:null
      jacket.material.needsUpdate=true
      jacket.material.color.setHex(level?color:0x65cbc5)
      jacket.material.emissive.setHex(level?color:0x184244)
      jacket.material.emissiveIntensity=outfit==='auto'?(level?.33:.58):.14
    }
  }
}
