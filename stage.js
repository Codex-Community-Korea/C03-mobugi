import {T,part,group} from './world.js'

function guitar(parent){
  const g=group(parent)
  g.name='Acoustic guitar'
  g.visible=false
  const shape=new T.Shape()
  shape.moveTo(-.28,0)
  shape.bezierCurveTo(-.28,.26,-.10,.23,-.025,.161)
  shape.bezierCurveTo(.045,.105,.095,.175,.15,.155)
  shape.bezierCurveTo(.265,.14,.265,-.14,.15,-.155)
  shape.bezierCurveTo(.095,-.175,.045,-.105,-.025,-.161)
  shape.bezierCurveTo(-.10,-.23,-.28,-.26,-.28,0)
  const rose=0x922523,wood=0x451e1a,ivory=0xffdf9f
  const shell=new T.ExtrudeGeometry(shape,{depth:.084,bevelSize:.005,bevelThickness:.006,bevelSegments:2})
  part(g,0,0,-.092,1,1,1,rose,shell)
  const face=new T.ShapeGeometry(shape)
  part(g,0,0,0,1,1,1,ivory,face)
  part(g,0,0,.001,.97,.965,1,0xef8b32,face)
  for(const [r,c,i] of [[.071,wood,2],[.065,ivory,3],[.059,0x1a100e,4]])
    part(g,.016,0,i*.001,1,1,1,c,new T.CircleGeometry(r,32))
  part(g,.349,0,-.009,.51,.066,.042,wood)
  part(g,.633,0,-.012,.145,.086,.035,rose)
  part(g,-.129,0,.01,.031,.137,.017,wood)
  for(let i=0;i<13;i++)part(g,.575-.034*i-.00047*i*i,0,.014,.003,.066,.003,ivory)
  for(let i=0;i<6;i++){
    part(g,.24,(i-2.5)*.009,.018,.75,.0016,.002,ivory)
    part(g,.6+.039*(i%3),i<3?.052:-.052,-.01,.018,.03,.019,ivory)
  }
  return g
}

// Aim a joint in player space without discarding wrist roll from the FBX.
function aim(root,bone,end,target,weight){
  const origin=bone.getWorldPosition(new T.Vector3())
  const dir=end.getWorldPosition(new T.Vector3()).sub(origin).normalize()
  const turn=new T.Quaternion().setFromUnitVectors(dir,root.localToWorld(target).sub(origin).normalize())
  const local=bone.parent.getWorldQuaternion(new T.Quaternion()).invert()
  local.multiply(turn).multiply(bone.getWorldQuaternion(new T.Quaternion()))
  bone.quaternion.slerp(local,weight)
}

export function makeStage(hero){
  const {root,body,arms,legs}=hero
  const instrument=hero.isPlayer?null:guitar(root)
  const notes=hero.isPlayer?[]:Array.from({length:4},(_,i)=>{
    const note=group(root),color=i%2?0xffcc60:0xfff5d5
    part(note,0,0,0,.045,.031,.015,color,new T.SphereGeometry(1,12,6),true)
    part(note,.035,.076,0,.014,.15,.012,color,undefined,true)
    part(note,.066,.134,0,.074,.025,.015,color,undefined,true).rotation.z=-.32
    note.rotation.z=-.21
    note.visible=false
    return note
  })
  const kneeling=group(body),legColor=hero.underwear?0xf1b894:0x161a25
  for(const side of [-1,1]){
    const x=.13*side
    part(kneeling,x,.66,.065,.19,.43,.2,legColor).rotation.x=-.32
    part(kneeling,x,.48,-.09,.18,.16,.45,legColor)
    part(kneeling,x,.53,-.33,.19,.23,.18,hero.underwear?legColor:0x231a1a)
  }
  kneeling.visible=false
  const local=bone=>root.worldToLocal(bone.getWorldPosition(new T.Vector3()))
  return ()=>{
    const a=hero.act,j=hero.joints
    if(instrument)instrument.visible=a?.type==='busk'
    for(const note of notes)note.visible=instrument.visible
    kneeling.visible=false
    if(!j){
      body.rotation.set(0,0,0)
      for(const leg of legs)leg.visible=true
      for(const arm of arms)arm.rotation.z=0
    }
    if(!a)return
    const t=a.elapsed
    const fade=T.MathUtils.smoothstep(Math.min(t,a.duration-t),0,.24)
    const rise=T.MathUtils.smoothstep(Math.min(t,a.duration-t),.14,1)
    const beat=Math.sin(t*Math.PI*5)
    if(a.type==='busk'){
      notes.forEach((note,i)=>{
        const p=(t/1.6+i/4)%1
        note.position.set((i%2?1:-1)*(.41+p*.31+.06*Math.sin(p*9)),1+p*.98,.14)
        note.scale.setScalar(fade*Math.sin(p*Math.PI))
      })
      instrument.scale.setScalar(fade)
      instrument.rotation.z=.12
      instrument.position.set(-.115,1.035,.36)
      if(j&&a.hasMotion){
        const left=local(j.LeftHand)
        left.y+=.10
        left.z+=.056
        aim(root,j.LeftArm,j.LeftHand,left,fade)
        const fret=local(j.LeftHandMiddle1)
        instrument.position.set(-.11,fret.y+.008,Math.max(.24,fret.z+.01))
        instrument.rotation.z=.095
        const pick=local(j.RightHand)
        pick.x+=.05
        pick.y-=.017
        pick.z=instrument.position.z+.035
        aim(root,j.RightArm,j.RightHand,pick,fade)
      }
    }
    if(!j){
      if(a.type==='beg'){
        body.position.y=-.396*rise
        body.rotation.x=rise*(.10+.045*beat)
        kneeling.visible=rise>.54
        for(const leg of legs)leg.visible=!kneeling.visible
        arms.forEach((arm,i)=>{
          arm.rotation.x=-rise*(1.55+.12*beat)
          arm.rotation.z=(i?-1:1)*rise*.43
          arm.rotation.order='XZY'
        })
      }else if(a.type==='dance'){
        body.rotation.z=.14*beat
        body.position.y=Math.abs(beat)*.08
        arms.forEach((arm,i)=>{arm.rotation.x=-1.75+beat*.75;arm.rotation.z=(i?1:-1)*.5})
        legs[0].rotation.x=.42*beat;legs[1].rotation.x=-.42*beat
      }else{
        arms[0].rotation.x=-.66+beat*.23
        arms[0].rotation.z=.33
        arms[1].rotation.x=-.81
      }
      return
    }
    // Older character packs may lack some of the optional clips.
    if(!a.hasMotion){
      if(a.type==='beg'){
        j.Hips.position.y-=43*rise
        for(const side of ['Left','Right']){
          j[side+'UpLeg'].rotation.x+=.22*rise
          j[side+'Leg'].rotation.x-=1.78*rise
        }
      }else if(a.type==='dance')j.Spine.rotation.z+=.28*beat
      for(const side of ['Left','Right']){
        const sign=side==='Left'?1:-1
        const target=a.type==='dance'?new T.Vector3(.52*sign,1.5+sign*.4*beat,.4):
          a.type==='busk'?new T.Vector3(sign===1?.32:-.12,sign===1?1.08:1.04+beat*.085,.37):
          new T.Vector3(.06*sign,.88,.42)
        aim(root,j[side+'Arm'],j[side+'Hand'],target,fade)
      }
    }
    if(a.type==='beg'){
      const press=T.MathUtils.smoothstep(Math.min(t,a.duration-t),.90,1.24)
      if(!press)return
      const bob=.5-.5*Math.cos((t-1.2)*7)
      j.Spine.rotation.x+=press*bob*.13
      j.Head.rotation.x+=press*bob*.18
      for(const side of ['Left','Right']){
        const sign=side==='Left'?1:-1
        const hand=j[side+'Hand']
        const wrist=local(hand)
        wrist.x=sign*.044
        wrist.y+=bob*.045
        aim(root,j[side+'Arm'],hand,wrist,press)
        const palm=local(hand)
        palm.x=sign*.018
        palm.y+=.096;palm.z+=.025
        aim(root,hand,j[side+'HandMiddle1'],palm,press)
      }
    }
  }
}
