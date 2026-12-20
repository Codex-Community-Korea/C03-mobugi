export const tipJar=12000
export const catalog=[
  {id:'auto',name:'아우라 의상',price:0,dye:'#2ba993',note:'아우라가 오르면 옷도 바뀌어요.'},
  {id:'berry',name:'딸기 우유 니트',price:800,dye:'#ff81ac',note:'분홍 니트와 포근한 귀마개.'},
  {id:'ice',name:'첫눈 패딩',price:1800,dye:'#82ceff',note:'하늘색 패딩에 하얀 방울 모자.'},
  {id:'captain',name:'산타 대장',price:3200,dye:'#992043',note:'금장 견장과 별이 새겨진 붉은 망토.'},
  {id:'friend',name:'여자친구',price:tipJar,dye:'#f73c60',note:'광장 어디든 당신의 뒤를 따라와요.'}
]
export function inventory(state){
  const owned=new Set(['auto'])
  let outfit='auto'
  return {
    has:id=>owned.has(id),
    get outfit(){return outfit},
    get companion(){return owned.has('friend')},
    select(id){
      const item=catalog.find(p=>p.id===id)
      if(!item||owned.has(id)&&id==='friend')return false
      if(!owned.has(id)){
        if(state.cash<item.price)return false
        state.cash-=item.price
        owned.add(id)
      }
      if(id!=='friend')outfit=id
      return true
    }
  }
}
