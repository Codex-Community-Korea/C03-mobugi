import {MathUtils} from 'three'

// Sweep the boom from the player, before moving the camera. A ray starting
// next to an obstacle must still be able to move away from its surface.
export function clearance(p,dx,dz,obstacles,eye=p.y) {
  let fraction=1
  const len2=dx*dx+dz*dz
  if(len2<1e-8)return fraction
  for(const axis of ['x','z']){
    const v=axis==='x'?dx:dz
    if(v)fraction=Math.min(fraction,(Math.sign(v)*19.52-p[axis])/v)
  }
  for(const o of obstacles){
    if(eye>=(o.cameraHeight??o.height))continue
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
    update(p,dt,jump,crouch,reset=false,act=null,finale=false,fallen=0){
      // Frame the hands in profile. The offset is removed before the next input update.
      const weight=act?MathUtils.smoothstep(Math.min(act.elapsed,act.duration-act.elapsed),0,.85):0
      const kneel=act?.type==='beg'
      const portrait=camera.aspect<.8
      const partner=(act?.help||act?.refusal)&&act.target.p
      orbit=kneel?weight*1.12:0
      if(partner){
        // Turn towards the pair even when the player approached from behind.
        const dx=p.x-partner.x,dz=p.z-partner.z
        // Use a side view at arm's length, then narrow the angle to fit a distant pair.
        const spread=MathUtils.smoothstep(Math.hypot(dx,dz),1.25,3.2)
        const yaw=Math.atan2(dx,dz)+MathUtils.lerp(Math.PI/2,portrait?.55:.94,spread)
        const delta=yaw-camera.rotation.y
        orbit=weight*Math.atan2(Math.sin(delta),Math.cos(delta))
      }
      camera.rotation.y+=orbit
      const yaw=camera.rotation.y, sin=Math.sin(yaw),cos=Math.cos(yaw)
      const offset=partner?((partner.x-p.x)*cos-(partner.z-p.z)*sin)/2:portrait&&kneel?.48:0
      const side=finale?0:Math.min(.81,camera.aspect*.99)*(1-weight)*(1-fallen)+offset*weight
      const angle=finale?.04:partner?MathUtils.lerp(pitch,-.10,weight):MathUtils.lerp(pitch,-.48,fallen)
      const length=portrait?3.7:3.35-weight*(partner?.58:kneel?.97:.88)
      const back=length*Math.cos(angle)
      const dx=sin*back+cos*side,dz=cos*back-sin*side
      const pivot=finale?1.06:1.49-crouch*.37-weight*(kneel?.76:.51)-1.13*fallen
      height=reset?pivot:MathUtils.damp(height,pivot,20,dt)
      const focus=height+jump*.87
      const available=clearance(p,dx,dz,obstacles,Math.min(focus,focus-Math.sin(angle)*length))
      extension=reset?available:Math.min(available,MathUtils.damp(extension,available,6,dt))
      const tight=MathUtils.smoothstep(1-extension,.09,.96)
      const lift=MathUtils.lerp(-Math.sin(angle)*length,2.25,tight)
      camera.position.set(p.x+dx*extension,Math.max(.55,focus+lift),p.z+dz*extension)
      camera.rotation.x=-Math.atan2(lift,back*extension+.79*tight)
      camera.updateMatrixWorld()
    }
  }
}
