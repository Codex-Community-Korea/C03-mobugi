// Use the same dimensions as the stage deck and parked cars.
export const stage={x:0,z:4.4,width:4.65,depth:1.65,height:.255}
export function platformAt(p,cars){
  if(Math.abs(p.x-stage.x)<=stage.width/2&&Math.abs(p.z-stage.z)<=stage.depth/2)
    return {kind:'stage',height:stage.height}
  for(const car of cars){
    const x=p.x-car.x,z=p.z-car.z
    const lateral=x*Math.cos(car.yaw)-z*Math.sin(car.yaw)
    const along=x*Math.sin(car.yaw)+z*Math.cos(car.yaw)
    if(Math.abs(lateral)<.97&&Math.abs(along)<2.22)
      return {kind:'car',height:Math.abs(along+.16)<1.33?1.535:1.01}
  }
  return {kind:null,height:0}
}
