import {T,renderer,scene} from './world.js'
import {catalog,inventory} from './economy.js'

const $=id=>document.getElementById(id)
const won=value=>'₩'+value.toLocaleString('ko-KR')

export function shop(s,model,friend,aura){
  const bag=inventory(s)
  const display=new T.Scene(),lens=new T.PerspectiveCamera(36,1,.1,30)
  const key=new T.DirectionalLight(0xffeace,2.3)
  key.position.set(2,4,3)
  display.add(key,new T.HemisphereLight(0xfffaff,0xb9e5ff,2))
  let item=catalog[0],drag,yaw=0
  const mirror=$('mirror'),panel=$('shop')
  const buttons=catalog.map(product=>{
    const button=document.createElement('button')
    const icon=document.createElement('i')
    icon.style.setProperty('--dye',product.dye)
    if(product.id==='friend'){icon.className='heart';icon.textContent='♥'}
    button.append(icon,product.name,document.createElement('b'))
    button.onclick=()=>{item=product;update()}
    $('rack').append(button)
    return button
  })
  function update(){
    const owned=bag.has(item.id),date=item.id==='friend'
    const active=date?owned:bag.outfit===item.id
    for(const [i,b] of buttons.entries()){
      const p=catalog[i]
      b.setAttribute('aria-pressed',p===item)
      b.lastChild.textContent=p.id===bag.outfit?'착용 중':bag.has(p.id)?'보유':won(p.price)
    }
    $('purse').textContent=won(s.cash)
    $('shopNotice').textContent=item.note
    const short=!owned&&item.price>s.cash
    $('buy').disabled=active||short
    $('buy').textContent=active?(date?'함께하는 중':'착용 중'):short?won(item.price-s.cash)+' 부족':owned?'갈아입기':date?'여자친구 구매':'구매하고 입기'
  }
  $('buy').onclick=()=>{
    if(!bag.select(item.id))return
    update()
    $('shopNotice').textContent=item.id==='friend'?'광장에서 함께 걸어요!':'다음 성장 단계에도 옷장에 남아요.'
  }
  mirror.onpointerdown=e=>{drag=e.clientX;mirror.setPointerCapture(e.pointerId)}
  mirror.onpointermove=e=>{
    if(mirror.hasPointerCapture(e.pointerId)){yaw+=(e.clientX-drag)*.016;drag=e.clientX}
  }
  function render(){
    const box=mirror.getBoundingClientRect()
    if(!box.height)return
    const n=item.id==='friend'?friend:model
    const visible=n.root.visible,old=n.p.clone(),angle=n.root.rotation.y
    display.add(n.root)
    n.p.set(0,0,0)
    n.root.visible=true
    if(n===model){
      model.outfit=item.id
      model.step({dt:0,speed:0,duck:false,jump:0,attack:0,recoil:0,aura:aura.score})
    }
    n.root.rotation.y=yaw
    lens.aspect=box.width/box.height
    lens.position.set(0,1.12,Math.max(3.85,2.05/lens.aspect))
    lens.lookAt(0,1,0)
    lens.updateProjectionMatrix()
    renderer.autoClear=false
    renderer.clearDepth()
    renderer.setViewport(box.left,innerHeight-box.bottom,box.width,box.height)
    renderer.render(display,lens)
    renderer.setViewport(0,0,innerWidth,innerHeight)
    renderer.autoClear=true
    scene.add(n.root)
    n.p.copy(old);n.root.rotation.y=angle;n.root.visible=visible
  }
  return {
    bag,render,
    open(){
      item=catalog.find(p=>p.id===bag.outfit)
      yaw=-.25
      panel.hidden=false
      update()
      $('closeShop').focus({preventScroll:true})
    },
    close(){panel.hidden=true},
    get visible(){return !panel.hidden}
  }
}
