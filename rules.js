export const talkThreshold=30
export const maxAura=999
const positive=aura=>Math.max(0,Math.min(maxAura,aura))

export const outfits=[
  {at:0,id:'street',name:'거리의 시작'},
  {at:talkThreshold,id:'mint',name:'민트 후드'},
  {at:200,id:'winter',name:'윈터 레드'},
  {at:450,id:'rudolph',name:'루돌프 코트'},
  {at:750,id:'royal',name:'산타 왕관'},
  {at:maxAura,id:'rainbow',name:'무지개 스타'}
]
export const outfitAt=aura=>outfits.findLastIndex(item=>positive(aura)>=item.at)

export function outfitFor(aura,selected='auto',delivering=false){
 if(delivering)return 'santa'
 return selected==='auto'?outfits[outfitAt(aura)].id:selected
}

export function muscleAmount(aura){
 const points=positive(aura)
 return .32*points/(points+180)
}

// Horizontal and vertical launch speed in metres per second, before the hit scores.
export function impulse(aura,received=false){
 const strength=positive(aura)/maxAura
 const power=received?(1-strength)**3:1-(1-strength)**2
 return {speed:1.6+power*12.4,lift:power*9.3}
}
