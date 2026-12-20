import {T,cam,scene,renderer} from '../world.js'

// Use a landscape camera even on portrait phones. Camera-mounted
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

// The report uses the instant the snowman's head comes off.
export function snowPhoto(z){
  return exposure([.44,1.5,z+3.3],[-.27,1.31,z],43)
}
