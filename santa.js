import {T,group,part} from './world.js'
import {stitch} from './actors.js'

const fleece=0xfff7df,ivory=0xffefd8,red=0xcb1020,gold=0xffc341
const sphere=new T.SphereGeometry(1,18,12)

// David's head joint is just above the chin. Keep the beard attached when
// Santa loses his coat, including while the head recoils during the duel.
export function santaBeard(head){
  const hair=group(head)
  hair.name='Santa beard'
  const curl=(x,y,z,w,h,d,c=fleece)=>part(hair,x,y,z,w,h,d,c,sphere)
  curl(0,-3.8,9,9.1,10,5.6,ivory)
  for(let i=-4;i<=4;i++){
    const u=i/4,edge=Math.abs(u)
    const lock=curl(8*u,-6+4*edge,12-3*u*u,2.7,9-3*edge,3.4,i%2?fleece:ivory)
    lock.rotation.z=-u*.29
    lock.rotation.x=-.24
    curl(6.1*u,-12+6*u*u,13.8-2*u*u,2.6,4.3-edge,2.8).rotation.z=-u*.47
  }
  for(const side of [-1,1]){
    curl(7.4*side,4.8,2.5,2.25,8.5,3.6,ivory)
    curl(7.2*side,1.6,6.5,2.6,6.1,3.8).rotation.x=-.43
    curl(4*side,2.2,11.5,5.1,2,2.6).rotation.z=-side*.31
    curl(7*side,.8,10.7,2.9,1.2,1.6).rotation.z=side*.39
    curl(3.55*side,11.2,9,2.6,.74,1).rotation.z=-side*.13
  }
  stitch(hair)
}

// The padded coat moves with the waist. Radii follow the curved front so
// the belt, buckle and buttons stay on the fabric as Santa turns.
export function santaCoat(j){
  const waist=group(j.Spine)
  const band=(y,r,h,d,c,top=1)=>part(waist,0,y,3,r,h,d,c,new T.CylinderGeometry(top,1,1,36))
  part(waist,0,7,3,23,30,21,red,sphere)
  band(-6,22,16,20,red,1.04)
  band(-14.4,22.7,4.7,20.5,fleece)
  band(.6,23.5,7,21.5,0x231b20)
  part(waist,0,.6,24.7,11,8.2,1.7,gold)
  part(waist,0,.6,25.7,7.3,5,.55,0x382027)
  part(waist,2.4,.6,26,5,1,.7,gold)
  for(const y of [9,16,23]){
    const z=3+21*Math.sqrt(1-((y-7)/30)**2)
    part(waist,0,y,z,1.55,1.55,1.15,gold,sphere)
  }
  stitch(waist)
  waist.children[0].name='Santa coat'
  for(const side of ['Left','Right']){
    part(j[side+'Hand'],0,-1,0,6.8,4.5,6.8,fleece,sphere)
    const boot=j[side+'Leg']
    part(boot,0,31,0,7.3,19,7.3,0x251c20,new T.CylinderGeometry(.82,1,1,20))
    part(boot,0,22,0,7.8,3,7.8,ivory,new T.CylinderGeometry(1,1,1,20))
  }
}
