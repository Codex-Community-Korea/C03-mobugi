import * as T from 'three'

const {smoothstep,lerp}=T.MathUtils
const bulge=(v,center,width)=>Math.exp(-(((v-center)/width)**2))

// Sculpt the second shape in the David rig's centimetre T-pose. The skin
// weights then carry both shapes through exactly the same animation.
export function torso(x,y,z){
  const side=Math.abs(x)
  const taper=smoothstep(y,103,138)*(1-smoothstep(y,142,152))
  const pecs=bulge(side,9,7.7)*bulge(y,132,6)
  const abs=bulge(side,4,3.5)*(bulge(y,108,2.4)+bulge(y,114,2.4)+bulge(y,120,2.4))
  const back=bulge(side,9,6)*bulge(y,133,10)
  const relief=z>0?4.8*pecs+2.3*abs:-3.5*back
  return [x*(1+.39*taper),y+2.7*bulge(y,145,4)*bulge(side,11,6),
    z*(1+.32*taper)+relief*smoothstep(Math.abs(z),1,8)]
}
export function arm(x,y,z){
  const a=Math.abs(x)
  const size=1+.7*bulge(a,22,6)+.84*bulge(a,35,7)+.59*bulge(a,53,6)
  return [x,142+(y-142)*size,-3+(z+3)*size]
}
export function leg(x,y,z){
  const size=.34*bulge(y,34,9)+.35*bulge(y,68,12)
  const center=Math.sign(x)*lerp(14,10,smoothstep(y,30,80))
  return [x+(x-center)*size*.8,y,z*(1+size)]
}

export function addMuscleTarget(geometry,positions){
  const target=new T.BufferGeometry()
  target.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  target.setIndex(geometry.index)
  target.computeVertexNormals()
  geometry.morphAttributes.position=[target.attributes.position]
  geometry.morphAttributes.normal=[target.attributes.normal]
}

// The classic player's jacket and trousers share their source meshes with NPCs.
export function fitClothes(source,trousers){
  const geometry=source.clone(),pos=geometry.attributes.position,positions=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    if(trousers)positions.push(...leg(x,y,z))
    else{
      const sleeve=smoothstep(Math.abs(x),14,24)
      const trunk=torso(x,y,z),limb=arm(x,y,z)
      for(let j=0;j<3;j++)positions.push(lerp(trunk[j],limb[j],sleeve))
    }
  }
  addMuscleTarget(geometry,positions)
  return geometry
}
