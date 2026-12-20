import {MathUtils} from 'three'

// Sweep the boom from the player, before moving the camera. A ray starting
// next to an obstacle must still be able to move away from its surface.
export function clearance(p,dx,dz,obstacles) {
  let fraction=1
  const len2=dx*dx+dz*dz
  if(len2<1e-8)return fraction
  for(const axis of ['x','z']){
    const v=axis==='x'?dx:dz
    if(v)fraction=Math.min(fraction,(Math.sign(v)*19.52-p[axis])/v)
  }
  for(const o of obstacles){
    if(p.y>=o.height)continue
    const x=o.x-p.x,z=o.z-p.z
    const along=dx*x+dz*z
    if(along<=0)continue
    const r=o.r+.18
    const discriminant=along*along-len2*(x*x+z*z-r*r)
    if(discriminant>=0)fraction=Math.min(fraction,(along-Math.sqrt(discriminant))/len2)
  }
  return MathUtils.clamp(fraction,0,1)
}

export function followCamera(camera,obstacles){
  let extension=1, height=1.49, pitch=-.145, orbit=0
  return {
    get pitch(){return pitch},
    tilt(value){pitch=MathUtils.clamp(value,-1.1,.29)},
    unwind(){camera.rotation.y-=orbit;orbit=0},
    update(p,dt,jump,crouch,reset=false,act=null){
      // Frame the hands in profile. The offset is removed before the next input update.
      const weight=act?MathUtils.smoothstep(Math.min(act.elapsed,act.duration-act.elapsed),0,.85):0
      const kneel=act?.type==='beg'
      orbit=kneel?weight*1.12:0
      camera.rotation.y+=orbit
      const yaw=camera.rotation.y, sin=Math.sin(yaw),cos=Math.cos(yaw)
      const portrait=camera.aspect<.8
      const side=Math.min(.81,camera.aspect*.99)*(1-weight)+(portrait&&kneel?.48*weight:0)
      const length=portrait?3.7:3.35-weight*(kneel?.97:.88)
      const back=length*Math.cos(pitch)
      const dx=sin*back+cos*side,dz=cos*back-sin*side
      const available=clearance(p,dx,dz,obstacles)
      // Contract immediately; ease back out after leaving a wall.
      extension=reset?available:Math.min(available,MathUtils.damp(extension,available,6,dt))
      const pivot=1.49+jump*.87-crouch*.37-weight*(kneel?.76:.51)
      height=reset?pivot:MathUtils.damp(height,pivot,20,dt)
      const tight=MathUtils.smoothstep(1-extension,.09,.96)
      const lift=MathUtils.lerp(-Math.sin(pitch)*length,2.25,tight)
      camera.position.set(p.x+dx*extension,Math.max(.55,height+lift),p.z+dz*extension)
      camera.rotation.x=-Math.atan2(lift,back*extension+.79*tight)
      camera.updateMatrixWorld()
    }
  }
}
