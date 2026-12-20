import dialogs from './dialogs.html?raw'
import {snowPhoto} from './camera.js'
import {formatDuration,record,signature,stopwatch} from './record.js'
import {printStory} from './print.js'

const $=id=>document.getElementById(id)
function reportCard(){
  const image=$('evePrint'),save=$('eveSave'),share=$('eveShare')
  const status=$('eveStatus'),loading=$('eveLoading')
  let file,url,closed=false
  function close(){
    closed=true
    if(url)URL.revokeObjectURL(url)
    image.removeAttribute('src')
    save.removeAttribute('href')
    file=url=null
  }
  async function show(data,cover){
    $('clearTime').textContent=data.duration
    image.alt=['크리스마스 인성 검사',data.name,data.headline,
      ...data.rows.map(r=>r.join(' ')),data.title,data.line].join('. ')
    try{
      const result=await printStory(data,cover)
      if(closed)return
      file=result
      url=URL.createObjectURL(file)
      image.src=save.href=url
      image.hidden=false
      loading.hidden=true
      save.download=file.name
      save.removeAttribute('aria-disabled')
      share.hidden=!(navigator.share&&navigator.canShare?.({files:[file]}))
    }catch(error){
      console.warn(error)
      // Keep the verdict readable even if the device cannot encode a JPEG.
      loading.textContent=image.alt
      save.hidden=true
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
  return {show,close}
}

export function christmasAlbum({stats,bag,pause,resume}){
  document.body.insertAdjacentHTML('beforeend',dialogs)
  const clock=stopwatch(),card=reportCard()
  const naming=$('eveName'),input=$('eveInput')
  // Typed characters must never advance the quest behind the dialog.
  naming.onkeydown=naming.onkeyup=event=>event.stopPropagation()
  let name='',reply,cover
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
    smash(){
      clock.finish()
      document.removeEventListener('visibilitychange',visibility)
    },
    broken(z){
      if(cover!==undefined)return
      try{cover=snowPhoto(z)}
      catch(error){cover=null;console.warn('기념사진을 찍지 못했어요.',error)}
    },
    apology(answer){
      reply=answer
      pause()
      naming.returnValue=''
      input.value=''
      naming.showModal()
      input.focus({preventScroll:true})
    },
    finish(photo,elapsed){
      const data=record(stats,clock.seconds,name,bag.companion,true)
      const duration=formatDuration(elapsed)
      const headline=data.rank?'인성 '+data.rank:'인성 순위 없음'
      const rows=[['클리어 시간',duration],['눈사람 부수기까지',data.time??'오프닝 생략'],...data.rows]
      card.show({...data,duration,headline,rows},cover||photo)
      cover=null
    },
    close:card.close
  }
}
