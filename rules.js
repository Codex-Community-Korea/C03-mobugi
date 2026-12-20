export const talkThreshold=30

// Keep improving past the first few performances, without a hard cap on score.
export function muscleAmount(aura){
 const points=Math.max(0,aura)
 return points/(points+150)
}

export const endings=[
 ['광장의 추격전','자정 종이 울렸다. 뒤에서 발소리가 또 들린다.'],
 ['광장의 근육왕','두 팔을 들어 올리자 광장 전체가 똑같은 포즈를 취했다.'],
 ['오늘 밤의 주인공','누군가 앙코르를 외쳤다. 이번엔 내가 무대에 설 차례다.'],
 ['주먹보다 인사','얼얼한 손을 펴고 지나가는 이웃에게 손을 흔들었다.'],
 ['크리스마스의 부자','주머니 속 동전들이 짤랑거린다.\n오늘은 조금 사치해도 괜찮겠지.'],
 ['고요한 밤','벤치에 앉아 한참 눈을 바라봤다.\n아무것도 하지 않은 하루도 충분히 좋은 하루일 수 있다.']
]
export function ending(s,aura){
 return aura<0?0:aura>=600?1:aura>=150?2:s.hits>=3?3:s.cash>=2500?4:5
}
