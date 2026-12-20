// Accumulate visible, active intervals without relying on the game's capped frame time.
export function stopwatch(now=()=>performance.now()){
  let start=null,ms=0,result=null
  function watch(available){
    if(result!==null)return
    if(available&&start===null)start=now()
    if(!available&&start!==null){
      ms+=Math.max(0,now()-start)
      start=null
    }
  }
  function finish(){
    watch(false)
    result??=Math.round(ms/10)/100
    return result
  }
  return {watch,finish,get seconds(){return result}}
}

export function formatDuration(seconds){
  const whole=Math.floor(seconds)
  const hours=Math.floor(whole/3600)
  const minutes=Math.floor(whole/60)%60
  return (hours?hours+'시간 ':'')+minutes+'분 '+String(whole%60).padStart(2,'0')+'초'
}

export function signature(input){
  const name=input.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu,'').trim().replace(/\s+/gu,' ')
  return Array.from(name).slice(0,12).join('').trim()||'아저씨'
}

// Fictional Santa Village scale. No player cohort, remote calls or random rerolls.
export function rank(seconds,hits=0){
  if(hits>=75)return '하위 0.01%'
  if(hits>=40)return '하위 0.1%'
  if(hits>=20)return '하위 1%'
  if(seconds===null)return null
  const p=Math.max(1,Math.min(99,Math.round(100*seconds**1.5/(seconds**1.5+4**1.5))))
  return p<=50?'하위 '+p+'%':'상위 '+(100-p)+'%'
}

export function verdict({hits,received,stolen,begged,companion,seconds,ended}){
  if(hits>=75)return ['인류의 적','산타가 올해 소원으로 내 체포를 빌었다.']
  if(hits>=40)return ['극악무도한 인간','산타가 내 이름으로 경보를 발령했다.']
  if(hits>=20)return ['서울광장의 재앙','이날 가장 많이 나눠 준 건 주먹이었다.']
  if(stolen&&companion)return ['사랑에 눈먼 도둑','가수의 전 재산으로 연애를 시작했다.']
  if(stolen)return ['캐럴 전문 소매치기','노래가 끝나기도 전에 돈통이 사라졌다.']
  if(received>=Math.max(14,hits*2))return ['인간 샌드백','산타보다 먼저 하늘을 날았다.']
  if(companion)return ['올겨울 솔로 탈출','사랑은 돈으로 살 수 있었다.']
  if(begged>=1000)return ['빈손으로 온 부자','지갑은 남들이 열고 정산은 내가 했다.']
  if(seconds!==null&&seconds<1)return ['반사신경만 합격','양심이 도착하기 전에 손이 먼저 나갔다.']
  if(seconds>=15)return ['고민 많은 악당','그렇게 오래 고민해 놓고 결국 부쉈다.']
  if(ended&&hits===5)return ['산타만 잡는 산타','채용 면접은 주먹 다섯 번으로 끝났다.']
  if(ended)return ['눈사람으로 갱생 완료','부순 눈사람은 몸으로 갚았다.']
  if(hits>0)return ['광장의 작은 불씨','눈사람 하나로 끝낼 생각은 없었다.']
  if(seconds===null)return ['서울광장 관찰 대상','산타가 아직 지켜보고 있다.']
  return ['눈사람의 천적','목격자가 이렇게 많을 줄은 몰랐다.']
}

export function record(stats,seconds,name,companion,ended){
  const data={...stats,seconds,name:signature(name),companion,ended}
  const [title,line]=verdict(data)
  return {...data,title,line,rank:rank(seconds,stats.hits),time:seconds===null?null:seconds.toFixed(2)+'초',
    rows:[['남을 때린 횟수',stats.hits,'회'],['남에게 맞은 횟수',stats.received,'회'],
      ['구걸로 번 돈',stats.begged,'원'],['훔친 돈',stats.stolen,'원']]
      .map(([label,value,unit])=>[label,value.toLocaleString('ko-KR')+unit])}
}
