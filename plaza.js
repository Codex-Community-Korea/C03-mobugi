import {T,group,part,sign,shadow} from './world.js'
import {toddler} from './snowman.js'
import {stage} from './platforms.js'
import {ring} from './stories.js'
import {makeStage} from './stage.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

const rounded=new RoundedBoxGeometry(1,1,1,2,.16)
const ball=new T.SphereGeometry(1,20,12)
const red=0xce233d,gold=0xffc252,cream=0xfff0c9,pine=0x16584b,navy=0x1f2535

export function plaza(hero,busker){
  const set=group()
  set.removeFromParent()
  const pole=group(set)
  pole.position.set(3.32,0,2.27)
  pole.rotation.y=.56
  shadow(pole,0,0,.58)
  part(pole,0,.59,0,.11,1.18,.11,pine)
  part(pole,0,.09,0,.61,.18,.61,navy,rounded)
  part(pole,0,1.13,0,.82,.84,.36,red,rounded)
  part(pole,0,1.1,.21,.24,.24,.09,cream,ball)
  const switchLight=part(pole,0,1.1,.25,.186,.186,.109,gold,ball,true)
  switchLight.material=switchLight.material.clone()
  sign(pole,'점 등',0,1.42,.19,1)
  const deck=group(set)
  deck.position.set(stage.x,0,stage.z)
  part(deck,0,stage.height/2,0,stage.width,stage.height,stage.depth,0x432236)
  part(deck,0,.236,.83,4.65,.046,.046,gold,undefined,true)
  for(const x of [-1.84,1.84]){
    part(deck,x,.67,0,.67,.85,.52,navy,rounded)
    for(const y of [.52,.89])part(deck,x,y,.27,.21,.18,.025,0x37435e,ball)
  }
  const can=group(set)
  can.position.set(0,.02,5.76)
  shadow(can,0,0,.57)
  part(can,0,.196,0,1,1,1,pine,new T.CylinderGeometry(.328,.257,.396,32))
  part(can,0,.404,0,1,1,1,gold,new T.TorusGeometry(.333,.03,10,32),true).rotation.x=Math.PI/2
  sign(can,'TIP',0,.206,.327,1.04)
  for(let i=0;i<8;i++){
    const a=i*2.4
    part(can,.19*Math.sin(a),.425+i%3*.013,.156*Math.cos(a),.12,.028,.102,gold,ball,true)
    if(i%2)part(can,.177*Math.sin(a),.452,.146*Math.cos(a),.16,.15,.025,0xa0cf98).rotation.z=a
  }
  const held=can.clone()
  held.scale.setScalar(.82)
  held.position.set(.36,.71,.15)
  hero.root.add(held)
  held.visible=false
  const gift=group(set)
  part(gift,0,0,0,.46,.486,.46,red,rounded)
  part(gift,0,.17,0,.494,.083,.494,red)
  for(const side of [-1,1]){
    part(gift,0,0,0,side>0?.092:.50,.50,side>0?.5:.092,gold)
    part(gift,.096*side,.3,0,.128,.055,.064,gold,ball).rotation.z=.42*side
  }
  const circle=part(set,ring.x,.046,ring.z,1,1,1,gold,new T.RingGeometry(3.27,3.33,80),true)
  circle.rotation.x=-Math.PI/2
  const child=toddler(set)
  child.root.position.set(0,0,11.8)
  const music=makeStage(busker)
  return {set,can,held,gift,child,pole,circle,music,switchLight}
}
