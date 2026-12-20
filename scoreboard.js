import {situation} from './aura.js'
import {talkThreshold} from './rules.js'

const $=id=>document.getElementById(id)
const fmt=n=>Number(n.toFixed(2)).toLocaleString('en-US')
function write(id,text){
  const el=$(id)
  if(el.textContent!==text)el.textContent=text
}
export function renderAura(aura,state,remaining){
  const seconds=Math.max(0,Math.ceil(remaining)),hype=Math.round(aura.hype*100)
  write('auraTime',Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'))
  // Rounding 29.9 up to 30 would make a dangerous conversation look safe.
  write('auraValue',Math.floor(aura.score).toLocaleString())
  const hostile=aura.score<0,risky=aura.score<talkThreshold
  $('reaction').classList.toggle('hostile',hostile)
  $('reaction').classList.toggle('risky',risky)
  write('reaction',hostile?'행인 추격 중':risky?'대화 위험 · '+talkThreshold+'점 미만':'대화 가능')
  write('eyes',aura.watchers+'명  ×'+fmt(aura.multiplier))
  write('hypeValue',hype+'%')
  if($('hype').value!==hype)$('hype').value=hype
  const r=aura.recent
  let detail=''
  if(r){
    const contexts=r.context.labels.join(' · ')
    detail=r.label+'  '+(r.points>0?'+':'')+fmt(r.points)+'  ·  '+r.base+' × '+fmt(r.audience)+' × '+
      fmt(r.context.multiplier)+' × '+Math.round(r.fresh*100)+'%'+(contexts?'  ·  '+contexts:'')
  }else if(seconds){
    const labels=situation(state).labels
    if(aura.perSecond)labels.push('관심 유지  +'+fmt(aura.perSecond)+'/초')
    detail=labels.join('  ·  ')
  }
  $('auraChange').classList.toggle('loss',r?.points<0)
  write('auraChange',detail)
}
