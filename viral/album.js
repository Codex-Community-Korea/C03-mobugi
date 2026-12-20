import dialogs from './dialogs.html?raw'
import {camera} from './camera.js'
import {hesitation,record,signature} from './record.js'
import {printStory} from './print.js'

const $=id=>document.getElementById(id)
function studio(print){
  const modal=$('eveStudio'),image=$('evePrint'),save=$('eveSave'),share=$('eveShare')
  const status=$('eveStatus'),colors=$('eveColors'),hint=$('eveHint')
  let kind,version=0,file,url
  const color=()=>colors.querySelector('[aria-pressed=true]').dataset.color
  function clear(){
    version++
    image.hidden=true
    image.removeAttribute('src')
    save.removeAttribute('href')
    save.setAttribute('aria-disabled','true')
    share.hidden=true
    status.textContent=''
    if(url)URL.revokeObjectURL(url)
    file=url=null
  }
  async function select(type){
    clear()
    const request=version
    kind=type
    const strip=type==='strip'
    $('eveCard').setAttribute('aria-pressed',String(!strip))
    $('eveStrip').setAttribute('aria-pressed',String(strip))
    colors.hidden=!strip
    hint.textContent=strip?'포장지 색을 골라 보세요.':'친구는 어떤 판정을 받았을까요?'
    const {data}=print
    image.alt=strip?data.name+'의 크리스마스 네컷':[
      data.name,data.time&&'눈사람을 부수기까지 '+data.time,data.rank&&'양심 '+data.rank,
      ...data.rows.map(r=>r.join(' ')),data.title,data.line].filter(Boolean).join('. ')
    const loading=$('eveLoading')
    loading.hidden=false
    loading.textContent='사진을 인화하고 있어요…'
    try{
      const result=await printStory({...print,kind,color:color()})
      if(request!==version)return
      file=result
      url=URL.createObjectURL(file)
      image.src=save.href=url
      image.hidden=false
      loading.hidden=true
      save.download=file.name
      save.removeAttribute('aria-disabled')
      share.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}))
    }catch(error){
      if(request!==version)return
      console.warn(error)
      loading.textContent='사진을 인화하지 못했어요. 아래에서 다시 선택해 주세요.'
    }
  }
  $('eveCard').onclick=()=>select('report')
  $('eveStrip').onclick=()=>select('strip')
  for(const node of colors.children){
    node.style.backgroundColor=node.dataset.color
    node.onclick=()=>{
      if(color()===node.dataset.color)return
      for(const item of colors.children)item.setAttribute('aria-pressed',String(item===node))
      select('strip')
    }
  }
  image.oncontextmenu=event=>event.stopPropagation()
  share.onclick=async()=>{
    if(!file)return
    try{await navigator.share({files:[file]})}
    catch(error){
      if(error.name!=='AbortError')status.textContent='이미지를 저장한 뒤 스토리에서 선택해 주세요.'
    }
  }
  save.onclick=()=>{status.textContent='저장한 사진을 인스타그램 스토리에서 골라 주세요.'}
  $('eveLink').hidden=!['http:','https:'].includes(location.protocol)
  $('eveLink').onclick=async()=>{
    const link=new URL(location.pathname,location.origin).href
    try{
      await navigator.clipboard.writeText(link)
      status.textContent=['localhost','127.0.0.1','[::1]'].includes(location.hostname)?
        '이 기기에서만 열리는 로컬 주소를 복사했어요.':'게임 링크를 복사했어요.'
    }catch{
      status.textContent=link
      const range=document.createRange()
      range.selectNodeContents(status)
      window.getSelection().removeAllRanges()
      window.getSelection().addRange(range)
    }
  }
  $('eveClose').onclick=()=>modal.close()
  modal.onclose=clear
  $('eveStrip').disabled=print.frames.length!==4
  const end=document.createElement('button')
  end.id='eveEnd'
  end.textContent='인성 검사 · 네컷 보기'
  end.onclick=()=>{
    if($('keepsake').hidden)return
    modal.showModal()
    select('report')
  }
  $('savePhoto').before(end)
}

export function christmasAlbum({stats,bag,pause,resume}){
  document.body.insertAdjacentHTML('beforeend',dialogs)
  const clock=hesitation(),roll=camera()
  const naming=$('eveName'),input=$('eveInput')
  for(const dialog of [naming,$('eveStudio')]){
    // A typed F, E, Space or Escape must never advance a quest behind a dialog.
    dialog.onkeydown=event=>event.stopPropagation()
    dialog.onkeyup=event=>event.stopPropagation()
  }
  let name='',reply
  naming.onclose=()=>{
    name=signature(naming.returnValue==='skip'?'':input.value)
    resume()
    reply(name==='아저씨'?name:name+' 아저씨')
  }
  naming.oncancel=()=>{naming.returnValue='skip'}
  function watch(available){clock.watch(available&&!document.hidden)}
  function visibility(){if(document.hidden)clock.watch(false)}
  document.addEventListener('visibilitychange',visibility)
  return {
    watch,
    smash(z){
      clock.finish()
      document.removeEventListener('visibilitychange',visibility)
      roll.snow(z,false)
    },
    broken(z){roll.snow(z,true)},
    play:roll.play,
    apology(answer){
      reply=answer
      pause()
      naming.returnValue=''
      input.value=''
      naming.showModal()
      input.focus({preventScroll:true})
    },
    finish(photo){
      roll.finish(photo)
      const {photos}=roll
      studio({frames:roll.strip(),cover:photos.smash||photos.duel||photos.wake||photo,
        data:record(stats,clock.seconds,name,bag.companion,true)})
    }
  }
}
