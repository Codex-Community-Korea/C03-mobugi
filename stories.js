// An encounter has a world target, a short interaction and a lasting response.
export const people = {
  cop: {
    actor:14, who:'야간 순경 지연', title:'아무도 안 보는 동안',
    intro:'혼자 순찰만 세 시간째예요. 눈싸움 한 판 어때요?',
    ask:'눈싸움 시작', goal:'눈덩이를 던져 황금 눈사람 2개 맞히기',
    success:'“두 발 다 명중! 저도 잠깐 어린애 같았어요.”',
    again:'“다음엔 제가 먼저 던질 거예요.”', credit:'지연의 호루라기',
    hurt:'“눈싸움이랬지, 주먹싸움이랬어요?”'
  },
  worker: {
    actor:1, who:'회사원 도윤', title:'사원증 없는 첫날',
    intro:'오늘 잘렸어요. 마지막 월급 봉투까지 날아갔고요.',
    ask:'봉투 찾기', goal:'횡단보도에 떨어진 월급 봉투 찾기',
    success:'“돈보다… 안에 딸이 그린 그림이 있었거든요.”',
    again:'“내일은 딸하고 종일 놀아 주려고요.”', credit:'도윤이 딸의 신청곡',
    hurt:'“오늘 진짜 길다…”'
  },
  neighbor: {
    actor:7, who:'거리의 이웃 태식', title:'라디오에 나오던 목소리',
    intro:'나도 한땐 가수였지. 내 노래가 든 테이프를 벤치에 두고 왔어.',
    ask:'테이프 찾기', goal:'벤치에 두고 온 테이프 찾기',
    success:'“20년 만에 이 전주를 듣네. 한 소절만 불러볼까?”',
    again:'“나 오늘 다시 무대에 서는 거야?”', credit:'태식의 깜짝 듀엣',
    hurt:'“옛날에도 이런 관객이 있었지.”'
  },
  singer: {
    actor:3, who:'거리 가수 수아', title:'첫 무대',
    intro:'사람들이 쳐다보면 박자가 자꾸 꼬여요. 옆에서 박수 좀 쳐 줄래요?',
    ask:'리허설 돕기', goal:'금색 구간에서 박수 세 번',
    success:'“이제 안 떨려요. 첫 곡은 당신한테 바칠게요.”',
    again:'“앞자리 비워놨어요. 꼭 와요!”', credit:'수아의 첫 헌정곡',
    hurt:'“야유는 익숙한데 이건 처음이네요.”'
  }
}

export function concertLine(log) {
  const joined = new Set(log.filter(e=>e.kind==='friend').map(e=>e.id))
  if(joined.has('singer') && joined.has('neighbor'))
    return '수아가 첫 소절을 놓치자, 태식이 20년 만에 마이크를 잡았다. 두 번째 소절부터는 두 사람의 목소리가 겹쳤다.'
  if(joined.has('singer')) return '“첫 박수를 쳐 준 분께.” 수아가 당신 쪽으로 마이크를 돌렸다.'
  if(joined.has('neighbor')) return '묵은 테이프가 돌기 시작했다. 태식의 첫 관객은 당신이었다.'
  if(joined.size) return log.filter(e=>e.kind==='friend').at(-1).again
  if(log.some(e=>e.kind==='theft')) return '봉투 안에서 삐뚤빼뚤한 글씨가 보였다. “아빠, 오늘은 일찍 와.”'
  if(log.some(e=>e.kind==='hurt')) return '“내일은 그냥 인사로 시작합시다.” 누군가 손을 흔들었다.'
  return ''
}
