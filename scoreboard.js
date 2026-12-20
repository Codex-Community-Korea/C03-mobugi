import {maxAura} from './rules.js'

const bar=document.getElementById('aura')
const value=document.getElementById('auraValue')
const fill=document.getElementById('auraFill')
bar.setAttribute('aria-valuemax',maxAura)
document.getElementById('auraMax').textContent=maxAura

export function renderAura(score){
  // Keep the visible number consistent with the threshold for safe conversations.
  const points=Math.floor(score)
  const label=(points>0?'+':'')+points
  if(value.textContent===label)return
  value.textContent=label
  bar.setAttribute('aria-valuenow',Math.max(0,points))
  bar.setAttribute('aria-valuetext',label+' / '+maxAura)
  bar.classList.toggle('loss',points<0)
  bar.classList.toggle('full',points>=maxAura)
  fill.style.width=Math.max(0,points)/maxAura*100+'%'
}

export function scorePop(points){
  if(!points)return
  const pop=document.getElementById('scorePop')
  pop.textContent='아우라 +'+points
  for(const effect of pop.getAnimations())effect.cancel()
  pop.animate(matchMedia('(prefers-reduced-motion:reduce)').matches?[{opacity:1},{opacity:0}]:[
    {opacity:0,scale:.6,translate:'0 10px'},
    {opacity:1,scale:1.13,offset:.13},
    {opacity:1,scale:1,translate:'0 -6px',offset:.68},
    {opacity:0,scale:1,translate:'0 -34px'}
  ],{duration:1500,easing:'ease-out'})
}

export function renderHint(text){
  const hint=document.getElementById('hint')
  if(hint.dataset.prompt===text)return
  hint.dataset.prompt=text
  hint.replaceChildren(...(text?text.split('　').map(action=>{
    const span=document.createElement('span')
    if(/^[EFB] /.test(action)){
      const key=document.createElement('kbd')
      key.textContent=action[0]
      span.append(key,action.slice(1))
    }else span.textContent=action
    return span
  }):[]))
}
