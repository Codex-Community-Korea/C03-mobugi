import {T,cam,scene,renderer} from '../world.js'

// One short exposure per milestone, even on portrait phones. Camera-mounted
// gloves and kicks belong to the main view and would float in these shots.
function exposure(eye,aim,fov){
  const lens=new T.PerspectiveCamera(fov,2,.05,130)
  lens.position.set(...eye)
  lens.lookAt(...aim)
  const size=renderer.getSize(new T.Vector2()),ratio=renderer.getPixelRatio()
  const visible=cam.visible
  const frame=document.createElement('canvas')
  frame.width=960
  frame.height=480
  try{
    cam.visible=false
    renderer.setDrawingBufferSize(frame.width,frame.height,1)
    renderer.render(scene,lens)
    frame.getContext('2d').drawImage(renderer.domElement,0,0)
    return frame
  }finally{
    renderer.setDrawingBufferSize(size.x,size.y,ratio)
    cam.visible=visible
  }
}

export function camera(){
  const photos={}
  const tried=new Set()
  function snap(id,...args){
    if(tried.has(id))return
    tried.add(id)
    try{photos[id]=exposure(...args)}
    catch(error){console.warn('기념사진을 찍지 못했어요.',id,error)}
  }
  function snow(z,broken){
    if(broken)snap('smash',[.44,1.5,z+3.3],[-.27,1.31,z],43)
    else snap('snow',[.45,1.26,z+3.22],[-.22,1.13,z],48)
  }
  function play(hero,events){
    const {x,y,z}=hero.p,fall=hero.fall
    if(!tried.has('wake'))snap('wake',[x+1.85,1.27,z-2.48],[x,1.02,z],40)
    if(!tried.has('air')&&fall&&!fall.landed&&y>1.25&&fall.age>=fall.airtime*.38){
      const a=hero.angle+1.16
      snap('air',[x+Math.sin(a)*3.5,y+.34,z+Math.cos(a)*3.5],[x,y+.8,z],42)
    }
    if(events.mode==='camera'&&!tried.has('couple')){
      snap('couple',[-4.78,1.43,10.98],[-3,1.06,7],31)
    }
    const boss=events.opponent
    if(boss&&!tried.has('duel')&&boss.hitSide&&boss.flinch<=.09&&hero.duelPunch){
      const a=Math.atan2(x-boss.p.x,z-boss.p.z)+1.34
      const cx=(x+boss.p.x)/2,cz=(z+boss.p.z)/2
      snap('duel',[cx+Math.sin(a)*2.8,1.1,cz+Math.cos(a)*2.8],[cx,1.29,cz],43)
    }
  }
  function finish(photo){
    photos.end=photo
  }
  // Keep the four moments in story order. In classic mode the couple replaces the prologue.
  function strip(){
    const {snow,smash,air,wake,couple,duel,end}=photos
    const opening=snow||smash
    const middle=[opening,air||wake,(!opening||!duel)&&couple,duel].filter(Boolean)
    if(middle.length<3&&snow&&smash)middle.splice(1,0,smash)
    return [...middle,end].filter(Boolean)
  }
  return {photos,snow,play,finish,strip}
}
