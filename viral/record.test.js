import test from 'node:test'
import assert from 'node:assert/strict'
import {formatDuration,rank,record,signature,stopwatch} from './record.js'

const stats={hits:5,punches:190,received:8,begged:2350,stolen:0}
const evaluate=(hits,seconds=7)=>record({...stats,hits,stolen:12000},seconds,'우진',true,true)

test('눈사람 버튼이 활성화된 시간만 합산하고 최초 입력 후에는 고정한다',()=>{
  let now=1000
  const clock=stopwatch(()=>now)
  assert.equal(clock.seconds,null)
  clock.watch(true)
  now+=140
  clock.watch(true)
  clock.watch(false)
  now+=42000
  clock.watch(false)
  clock.watch(true)
  now+=230
  assert.equal(clock.finish(),.37)
  now+=2000
  clock.watch(true)
  assert.equal(clock.finish(),.37)
})

test('같은 기록의 양심 판정은 일정하고 오프닝 건너뛰기는 0초로 처리하지 않는다',()=>{
  assert.equal(rank(null),null)
  assert.equal(rank(.37),'하위 3%')
  assert.equal(rank(0),'하위 1%')
  assert.equal(rank(600),'상위 1%')
  assert.equal(record(stats,null,'',false,true).time,null)
  assert.deepEqual(evaluate(5),evaluate(5))
})

test('헛주먹은 제외하고 돈통과 연애보다 다수 적중을 우선한다',()=>{
  assert.equal(evaluate(5).title,'사랑에 눈먼 도둑')
  for(const [hits,title,place] of [
    [20,'서울광장의 재앙','하위 1%'],
    [40,'극악무도한 인간','하위 0.1%'],
    [75,'인류의 적','하위 0.01%']
  ]){
    const result=evaluate(hits,180)
    assert.equal(result.title,title)
    assert.equal(result.rank,place)
  }
  assert.equal(record({...stats,begged:0},.33,'우진',false,true).title,'반사신경만 합격')
})

test('입력한 이름과 실제 누적 통계를 보존한다',()=>{
  const snapshot=evaluate(40,3.1)
  assert.equal(snapshot.time,'3.10초')
  assert.equal(snapshot.name,'우진')
  assert.deepEqual(snapshot.rows.map(([,val])=>val),['40회','8회','2,350원','12,000원'])
  assert.equal(signature('    '),'아저씨')
  assert.equal(signature(' 우진   산타  '),'우진 산타')
  assert.equal(signature('가'.repeat(20)),'가'.repeat(12))
})

test('클리어 시간은 활성 구간만 합산하고 마지막 선택 후에는 늘어나지 않는다',()=>{
  let ms=0
  const timer=stopwatch(()=>ms)
  ms+=5000
  timer.watch(true)
  ms+=59300
  timer.watch(false)
  ms+=120000
  timer.watch(true)
  ms+=1800
  assert.equal(formatDuration(timer.finish()),'1분 01초')
  ms+=14000
  timer.watch(true)
  assert.equal(timer.finish(),61.1)
  assert.equal(formatDuration(0),'0분 00초')
  assert.equal(formatDuration(59.9),'0분 59초')
  assert.equal(formatDuration(3600),'1시간 0분 00초')
  assert.equal(formatDuration(7385),'2시간 3분 05초')
})
