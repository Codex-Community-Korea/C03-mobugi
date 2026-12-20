# 노숙귀환 UI 적용 가이드

서울광장의 3D 장면 위에 **눈사람 목도리 버튼, 별 모양 아우라 점수, 사건 쪽지, 우표가 붙은 결과 엽서**를 얹는 패치입니다. 맨 아래 접힌 부분에 UI 변경분이 들어 있습니다. 이 파일을 내려받으면 별도의 UI 소스 브랜치 없이 적용할 수 있습니다.

기준은 [모부기 main의 e506ba9](https://github.com/Codex-Community-Korea/C03-mobugi/commit/e506ba9b1c12f135b16281a18906bab8be687863)입니다. **작업 중인 게임의 맵, 캐릭터, 점수 공식, 경제와 사건 진행은 그대로 유지합니다.** 운동·옷가게·돈통은 기능이 준비된 브랜치에서 연결할 수 있도록 화면 요소만 넣어 두었습니다.

## 1. 내 브랜치에 적용하기

프로젝트 루트에서 실행하세요. 작업 중인 변경은 먼저 커밋하거나 별도로 보관하세요. 기존에 `UI.md`가 있으면 아래 `restore` 대신 이 문서의 **Raw**를 `nosuk-ui.md`로 저장한 뒤 이후 명령의 파일명도 바꿉니다.

```sh
git status --short
git switch -c codex/apply-nosuk-ui
git fetch origin codex/nosukgwihwan-ui-guide
git restore --source=FETCH_HEAD --worktree -- UI.md
git apply --stat UI.md
git apply --check UI.md
```

**검사가 성공하면** 아래 명령을 실행합니다. `git apply`는 문서 하단의 diff만 읽습니다. 이 작업은 커밋이나 푸시를 하지 않습니다.

```sh
git apply UI.md
git status --short
```

**검사에서 충돌이 나오면** 여기서 자동 적용을 멈추고 3절의 파일별 연결표를 따라 합칩니다. 다른 팀원의 `game.js`를 통째로 교체하지 마세요. 이미 같은 화면이 있다면 중복으로 적용할 필요가 없습니다.

### 글꼴과 실행

[Google Fonts의 주아체](https://github.com/google/fonts/tree/main/ofl/jua)를 `public/fonts/Jua-Regular.ttf`에 한 번 저장합니다. 글꼴 라이선스는 패치에 포함됩니다. Windows PowerShell에서는 아래 `curl`을 `curl.exe`로 실행하세요.

```sh
curl -fL https://raw.githubusercontent.com/google/fonts/main/ofl/jua/Jua-Regular.ttf -o public/fonts/Jua-Regular.ttf
```

기존 작업 폴더에 의존성이 설치돼 있으면 바로 실행합니다. 새로 복제한 폴더는 먼저 Node.js 24에서 `npm ci`를 실행하세요.

```sh
npm test
node ui-check.mjs
npm run dev
```

Vite가 출력한 주소에서 오프닝을 보고, 주소 뒤에 `?classic`을 붙이면 바로 메뉴와 본편을 확인할 수 있습니다. 화면 검사는 Chrome과 프로젝트의 `playwright-core`를 사용합니다. 배포 시 글꼴과 `public/fonts/Jua-OFL.txt`를 함께 포함하세요.

## 2. 화면 기준

| 장면 | 화면에서 확인할 것 |
| --- | --- |
| 눈사람 만들기 | 왼쪽 위에 기울어진 제목과 호랑가시나무 잎, 아래에 빨간 목도리 버튼이 보입니다. 손과 눈사람 얼굴이 가운데에 남습니다. |
| 플레이 | 왼쪽 위에 별과 아우라, 관객 수·열기를 모읍니다. 4분 타이머는 위쪽 중앙, 시각·지갑·일시정지는 오른쪽입니다. |
| 득점 | 캐릭터 옆에 행동 이름과 증감량이 짧게 뜹니다. 왼쪽에는 실제 판정에 사용한 배율이 남습니다. 같은 프레임에 HUD를 다시 그려도 애니메이션은 한 번만 재생합니다. |
| 사건 | 우측 사건 쪽지에는 인물, 남은 시간, 지금 할 일만 둡니다. 화면 밖 목표에는 방향 화살표를 씁니다. |
| 조작 | 왼쪽 아래는 구걸·재롱·버스킹, 하단 중앙은 지금 가능한 행동입니다. 공연 중에는 진행 막대와 취소 방법으로 바뀝니다. |
| 일시정지·결과 | 엽서에 점수, 함께한 이웃, 잔액, 전투 기록을 모읍니다. 오프닝 일시정지에서는 아직 없는 기록을 숨깁니다. |
| 터치 | 왼쪽은 이동 패드, 오른쪽은 상호작용·공격 버튼입니다. 키캡을 숨기고 손가락을 떼면 이동을 즉시 멈춥니다. |

색은 `story.css`의 변수에서 조정합니다. 기본 글자 `--cream #fff5d9`, 점수 `--gold #ffda80`, 종이 `--paper #fff1d2`, 잉크 `--ink #19242e`, 상록색 `--pine #175648`, 목도리 `--red #c62736`을 씁니다. 아이콘은 `index.html` 속 SVG 심벌을 재사용합니다.

## 3. 이미 수정한 파일이 있을 때

하단 패치에서 파일 이름을 검색하세요. 파일 단위로 먼저 검사하려면 `git apply --check --include=story.css UI.md`처럼 실행합니다. 충돌 파일은 필요한 부분만 수동으로 합치고, 화면 구조와 렌더러가 모두 연결된 뒤 게임을 실행하세요.

| 파일 | 남겨야 하는 연결 |
| --- | --- |
| `index.html`, `story.css` | 기존 인라인 스타일은 제거하고 외부 스타일시트를 한 번만 로드합니다. 기존 게임에 추가된 DOM은 보존하고 중복 ID를 없앱니다. `[hidden]` 규칙과 캔버스로 포인터가 통과하는 기본 동작을 유지합니다. |
| `scoreboard.js` | 매 프레임 `renderAura(aura, conditions(), duration-time)`와 `renderHint(hint, n, choice.label, held)`를 호출합니다. `scoreBeat(result)`는 실제 판정 직후 한 번만 호출합니다. 아우라 점수와 대화 기준은 게임에서 읽습니다. |
| `game.js` | `#clock` 전체를 덮으면 지갑이 사라집니다. `#worldTime`과 `#wallet`을 각각 갱신하세요. `showMenu`에서 `$('menu').dataset.mode`를 `intro`, `pause`, `end` 중 하나로 정하고 `#startLabel`, `#narrative`, `#results` 내부의 개별 필드에 기록합니다. |
| `opening.js`, `smalltalk.js` | `#walking`은 눈사람과의 거리에 따라 바꿉니다. 말풍선 좌우 여백을 확보하고 오프닝이 끝나면 같은 `#stick`을 `#touch`로 옮깁니다. |
| `encounters.js` | 목표가 화면 밖이면 `#waypoint`에 `offscreen` 클래스를 붙입니다. 사건별 좌표 계산과 입력 우선순위는 유지합니다. |
| `ui-check.mjs`, `opening-check.mjs` | 폰트 경로와 DOM 선택자를 업데이트합니다. `aura.js`가 새 모듈을 가져오면 UI 검사의 로컬 파일 목록에도 추가합니다. |

### 추가 기능이 있는 브랜치에서만 연결하기

- **골격근량과 옷가게**　운동과 옷가게 입력을 구현한 뒤 `document.getElementById('utilities').hidden = false`를 실행합니다. `KeyH`는 운동, `KeyO`는 상점입니다. `#muscle`에는 `s.muscleKg.toFixed(1) + 'kg'`를 표시하고 `#condition`에는 골격근량과 현재 의상 이름을 씁니다.
- **시착**　`#shop`을 열면 게임 진행과 입력을 멈춥니다. `#mirror`는 캔버스 위 투명 회전 영역입니다. `#rack`에 옷 목록, `#purse`에 잔액, `#shopNotice`에 안내를 표시합니다. 결제는 `#buy`로 확정할 때만 처리합니다. `#closeShop` 또는 Esc로 닫으면 구입한 옷과 원래 위치를 복구합니다.
- **거리 가수**　돈통이 보일 때만 `#buskerTag`에 금액을 표시합니다. `renderHint`의 첫 인자에 `E 1,000원 넣기　F 돈통 들고 튀기`처럼 전각 공백으로 행동을 나눠 전달합니다. 터치 화면에서는 사용·대화 버튼 이름을 씁니다. 실제 입력 처리와 화면 안내의 우선순위를 맞춥니다.
- **각성**　게임에서 단계 상승을 판정한 경우에만 `scoreBeat(result, '황금빛')`처럼 두 번째 인자를 줍니다. `#nextLevel`을 표시하고 다음 단계까지 남은 점수를 넣습니다. 50·150·300점은 현재 기획값입니다. 열기 배율이 있는 버전은 `#formula`에도 그 값을 포함하세요.

## 4. 합치기 전 점검

- [ ] `node ui-check.mjs`에서 320×568, 390×844, 568×320, 844×390, 960×600, 1440×900이 모두 통과합니다.
- [ ] 개발 서버를 켜고 `node opening-check.mjs` 또는 직접 플레이로 눈사람 파괴, 암전, 본편 전환, 터치 패드 이동을 확인합니다.
- [ ] 아우라가 30 미만일 때 대화 위험을 표시합니다. 30점부터 대화 가능으로 전환되고 음수에서는 추격 안내가 보입니다.
- [ ] 구걸·재롱·버스킹 도중 이동하면 진행 막대가 닫힙니다. Esc를 눌렀다 돌아와도 지갑, 타이머, 버튼 아이콘이 남아 있습니다.
- [ ] 자정에 엽서가 열리고 계속 놀기·다시 시작이 동작합니다. `npm run build` 후 배포본에서도 글꼴이 보입니다.

## 5. 적용용 패치

<details>
<summary>UI 파일 변경분 보기</summary>

```diff
diff --git a/encounters.js b/encounters.js
index 7353032..9770147 100644
--- a/encounters.js
+++ b/encounters.js
@@ -171,6 +171,7 @@ export function encounters({crowd,s,msg,sound,range,player,score}){
     const x=off?side*.84:projection.x,y=off?0:T.MathUtils.clamp(projection.y,-.48,.53)
     marker.style.left=(50+45*x)+'%'
     marker.style.top=(50-48*y)+'%'
+    marker.classList.toggle('offscreen',off)
     marker.textContent=(off?(side===1?'▶ ':'◀ '):'◆ ')+Math.round(range(p))+'m'
     marker.hidden=near(p)&&!off
   }
diff --git a/game.js b/game.js
index d7898c1..281e530 100644
--- a/game.js
+++ b/game.js
@@ -9,7 +9,7 @@ import {scene,cam,T,part,renderer,weather,obstacles,cars,halos,burst,celebrate}
 import {person,prop,bedroll} from './actors.js'
 import {createAura,clearView} from './aura.js'
 import {platformAt} from './platforms.js'
-import {renderAura} from './scoreboard.js'
+import {renderAura,renderHint,scoreBeat} from './scoreboard.js'
 import {talkThreshold,ending,endings} from './rules.js'
 import {provoke,react,punchPose} from './reactions.js'
 const $=id=>document.getElementById(id),canvas=renderer.domElement
@@ -30,7 +30,10 @@ function conditions(){
    car:grounded&&floor.kind==='car',stage:grounded&&floor.kind==='stage',air:!grounded}
 }
 function score(type){
- if(!final&&time<duration)return aura.award(type,conditions())
+ if(final||time>=duration)return
+ const r=aura.award(type,conditions())
+ if(r)scoreBeat(r)
+ return r
 }
 const range=(a,b=player)=>Math.hypot(a.x-b.x,a.z-b.z)
 const clamp=T.MathUtils.clamp
@@ -371,11 +374,14 @@ function update(dt,frame=dt){
  if(time>=duration&&!final){
  aura.end();events.end();burst();
  final=true;halos.material.opacity=1.25;sound(392,2,.17);sound(587,2,.09)
- msg("✦　Merry Christmas　✦",3)
+ msg("메리 크리스마스!",3)
  }
  if(final&&!presented&&time>=duration+2.4){presented=true;showMenu(true)}
  const minutes=Math.min(180,Math.floor(time/duration*180))
- $('clock').textContent=(minutes===180?'00':21+Math.floor(minutes/60))+':'+String(minutes%60).padStart(2,'0')+'　₩'+s.cash.toLocaleString()
+ const clock=(minutes===180?'00':21+Math.floor(minutes/60))+':'+String(minutes%60).padStart(2,'0')
+ if($('worldTime').textContent!==clock)$('worldTime').textContent=clock
+ const cash='₩'+s.cash.toLocaleString()
+ if($('wallet').textContent!==cash)$('wallet').textContent=cash
  renderAura(aura,conditions(),duration-time)
  let n=citizen(),choice=target()
  const act=hero.act
@@ -385,50 +391,48 @@ function update(dt,frame=dt){
    $('playing').textContent=act.title+(act.target?'':'　관객 '+aura.watchers+'명')+'　·　이동 시 취소'
  }
  const hint=events.label(aura.score>=talkThreshold?n:null)
- $('hint').textContent=hint||((n?'F 말 걸기　':'')+'E '+choice.label)
- if(matchMedia('(pointer:coarse)').matches){
-   if(!hint)$('hint').textContent=$('hint').textContent.replace('E ','').replace('F ','')
-   document.querySelector('[data-key=hit]').textContent=held?'투척':'주먹'
- }
+ renderHint(hint,n,choice.label,held)
  if(time>toastUntil)$('toast').textContent=''
 }
 function showMenu(end=false){
  active=false;keys.clear();stick.x=stick.z=0
  if(document.pointerLockElement)document.exitPointerLock()
  $('menu').hidden=false;$('hud').hidden=true
+ $('menu').dataset.mode=intro?'intro':end?'end':'pause'
+ $('menu').scrollTop=0
+ $('startLabel').textContent=end?'계속 놀기':'계속하기'
+ $('again').hidden=$('results').hidden=!!intro
+ $('tag').textContent=end?'12월 25일 자정　서울광장':'일시정지'
+ $('title').textContent='노숙귀환'
  if(intro){
    intro.quiet()
    $('prologue').hidden=true
-   $('start').textContent='계속하기　→'
-   $('guide').textContent='WASD 이동　 드래그로 둘러보기'
-   $('story').textContent='아이와 눈사람을 만드는 동안 주민들이 삼삼오오 모여 이야기를 나눈다.'
-   $('title').textContent='성탄 전야';$('title').className='end'
+   $('narrative').textContent='아이와 눈사람을 만드는 사이, 광장에 사람들이 모여들었다.'
    return
  }
- $('again').hidden=false;$('start').textContent='계속 놀기　→'
  const result=ending(s,aura.score)
  let [name,line]=endings[result]
  if(result===5&&events.count()>0){
    name=events.count()===events.total?'네 명의 초대장':'우리 동네의 밤'
    line='오늘 밤 잘 곳을 묻기도 전에, 누군가 내 자리를 비워 뒀다.'
  }
- $('tag').textContent=end?'✦　12.25　·　MERRY CHRISTMAS':'✦　잠시 쉬는 중'
- $('title').className='end';$('title').textContent=end?name:'성탄 전야'
- const memory=end?events.summary():''
- $('story').textContent='AURA  '+Math.floor(aura.score).toLocaleString()+'점\n'+(end?line+'\n'+(memory?'\n'+memory+'\n':'')+'\n':'')+'함께한 이웃 '+events.count()+' / '+events.total+'　잔액 '+s.cash.toLocaleString()+'원\n주먹질 '+s.punches+'회　적중 '+s.hits+'회　피격 '+s.received+'회'
+ if(end)$('title').textContent=name
+ $('narrative').textContent=end?[line,events.summary()].filter(Boolean).join('\n'):''
+ $('finalScore').textContent='아우라 '+Math.floor(aura.score).toLocaleString()+'점'
+ $('neighbors').textContent='함께한 이웃 '+events.count()+'/'+events.total
+ $('balance').textContent='잔액 '+s.cash.toLocaleString()+'원'
+ $('fight').textContent='주먹질 '+s.punches+'회　적중 '+s.hits+'회　피격 '+s.received+'회'
 }
 const pad=$('stick')
-const guide=$('guide').textContent
 let intro=null
 function finishIntro(){
  intro=null
  keys.clear();stick.x=stick.z=0
  bedroll(player.x,player.z)
  $('touch').prepend(pad)
- $('guide').textContent=guide
  $('hud').hidden=false;hero.root.visible=true;begun=true
  follow.update(player,0,0,0,true)
- msg('4분 동안 아우라를 모아 근육을 키우세요!\n30점 미만일 땐 말 걸면 맞아요.',3)
+ msg('자정까지 4분, 재롱과 버스킹으로 아우라를 모으세요.\n30점 미만일 땐 말 걸면 맞아요.',3)
  update(0)
  $('blackout').classList.add('wake')
  $('blackout').style.opacity=0
@@ -471,7 +475,19 @@ function action(code){
  if(code==='hit')attack()
  if(code==='throw'&&cool<=0){cool=.38;release(true)}
 }
-onkeydown=e=>{if(active&&!e.repeat){if(intro)enableSound();keys.add(e.code);action(e.code)}}
+onkeydown=e=>{
+ if(e.repeat)return
+ if(!active){
+   if(e.code==='Escape'&&['intro','pause'].includes($('menu').dataset.mode))$('start').click()
+   return
+ }
+ if(intro)enableSound()
+ if(e.code==='Space'){
+   if(e.target.matches?.('button:focus-visible'))return
+   e.preventDefault()
+ }
+ keys.add(e.code);action(e.code)
+}
 onkeyup=e=>keys.delete(e.code)
 onblur=()=>{
  if(intro&&intro.exploring){keys.clear();stick.x=stick.z=0;return}
@@ -502,13 +518,17 @@ canvas.onpointerup=e=>{
  }
 }
 canvas.onlostpointercapture=()=>drag=null
-for(let b of document.querySelectorAll('[data-key]'))b.onpointerdown=()=>action(b.dataset.key)
+for(let b of document.querySelectorAll('[data-key]')){
+ b.onpointerdown=e=>{e.preventDefault();action(b.dataset.key)}
+ b.onclick=e=>{if(e.detail===0)action(b.dataset.key)}
+}
 pad.onpointerdown=e=>{if(intro)enableSound();pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
 pad.onpointermove=e=>{
  if(!pad.hasPointerCapture(e.pointerId))return
  let r=pad.getBoundingClientRect()
- stick.x=clamp((e.clientX-r.left-53)/32,-1.3,1.3);stick.z=clamp((e.clientY-r.top-53)/32,-1.3,1.3)
- $('thumb').style.transform='translate('+stick.x*23+'px,'+stick.z*23+'px)'
+ stick.x=clamp((e.clientX-r.left-r.width/2)/(r.width*.30),-1.3,1.3)
+ stick.z=clamp((e.clientY-r.top-r.height/2)/(r.height*.30),-1.3,1.3)
+ $('thumb').style.transform='translate('+stick.x*r.width*.22+'px,'+stick.z*r.height*.22+'px)'
 }
 pad.onlostpointercapture=()=>{stick.x=stick.z=0;$('thumb').style.transform=''}
 if(import.meta.env.DEV)window.addEventListener('keydown',e=>{if(active&&!intro&&!final&&e.code==='F9')time=duration-5})
diff --git a/index.html b/index.html
index 5a2c5be..651c169 100644
--- a/index.html
+++ b/index.html
@@ -1,31 +1,194 @@
 <!doctype html>
-<html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><link rel="icon" href="data:,"><title>Homeless Christmas · 성탄 전야</title>
-<style>
-*{box-sizing:border-box;touch-action:none;user-select:none}body{margin:0;background:#101636;color:ivory;font: bold 15px system-ui;overflow:hidden}canvas,section{position:fixed;inset:0}section{pointer-events:none}button{pointer-events:auto;background:#ba2639;color:white;border:0;border-radius:40px;font:inherit;padding:16px 30px;cursor:pointer;box-shadow:0 3px 0 #72172a}button:hover{background:#df394a}#menu{background:linear-gradient(90deg,#080f28d9,transparent 68%),linear-gradient(0deg,#0d122988,transparent 42%);display:flex;flex-direction:column;justify-content:center;align-items:start;padding:6vw;text-shadow:0 2px 8px #15152c66}
-small{color:#ffda90;letter-spacing:.22em;font: bold 12px system-ui;letter-spacing:.2em}h1{font:italic bold clamp(54px,8vw,145px)/.85 Georgia,serif;margin:3vh 0 2vh;letter-spacing:-.065em;color:#fff5dc}p{line-height:1.8;font-weight:500;white-space:pre-line}#guide{position:absolute;bottom:5%;font-size:13px;color:#e7e5ef}#menu button{margin-top:2vh;min-width:200px}
-#hud{text-shadow:0 1px 5px #111}header{display:flex;justify-content:space-between;padding:18px;align-items:start}header div,#hint,#toast{border-radius:15px;padding:10px 16px;background:#121832c9}#dot,#hint,#toast{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%)}#dot{border-radius:50%;border:1px solid #3339;width:7px;height:7px;background:white}#hint{top:62%;white-space:nowrap}#toast{top:20%;text-align:center}#flash{position:fixed;inset:0;box-shadow:inset 0 0 15vw #ff001d;opacity:0}
-[hidden],#hint:empty,#toast:empty,#touch{display:none!important}
-@media(pointer:coarse){#guide{display:none}#touch{display:flex!important;position:absolute;bottom:6%;right:4%;gap:10px;max-width:180px;flex-wrap:wrap;justify-content:end}#touch button,#stick{background:#121832ad;border:1px solid #fff6;padding:13px;box-shadow:none}#stick{pointer-events:auto;position:fixed;left:6%;bottom:9%;width:106px;height:106px;border-radius:100%;display:grid;place-items:center}#thumb{width:44px;height:44px;background:#fff9;border-radius:100%}header{padding:8px;font-size:12px}#hint{font-size:12px}#toast{width:max-content;max-width:90%}#menu{justify-content:end;padding-bottom:10vh}h1{font-size:min(14vw,15vh)}p{font-size:13px}}
-#again{background:#243155;box-shadow:none;padding:9px 15px;font-size:13px}#title.end{font:800 clamp(32px,5vw,80px) system-ui;letter-spacing:-.06em}#story{max-width:90vw}</style><link rel="stylesheet" href="/story.css"></head><body>
-<section id="hud" hidden><header><div id="clock"></div><div id="aura">
-  <span>AURA<b id="auraValue">0</b></span>
-  <span>EYES ON YOU<b id="eyes">0명 ×0.5</b></span>
-  <span>HYPE<b id="hypeValue">0%</b><meter min="0" max="100" value="0" id="hype" aria-label="HYPE"></meter></span>
-  <span>TIME<b id="auraTime">4:00</b></span>
-  <output id="auraChange"></output>
-</div><div id="reaction"></div></header>
-<aside id="episode" hidden><span id="remaining"></span><span id="person"></span><div id="eventName"></div>
-<div id="request"></div><div id="beat" hidden><span id="pulse"></span></div></aside>
-<div id="waypoint" hidden></div><div id="dot"></div><div id="hint"></div><div id="toast"></div><div id="flash"></div>
-<div id="acts"><button data-key="KeyB"><kbd>B</kbd>구걸</button><button data-key="KeyJ"><kbd>J</kbd>재롱</button><button data-key="KeyK"><kbd>K</kbd>버스킹</button></div>
-<div id="onstage"><span id="playing"></span><div id="progress"></div></div>
-<div id="touch"><div id="stick"><div id="thumb"></div></div><button data-key="Space">점프</button><button data-key="KeyF">대화</button><button data-key="throw">던지기</button><button data-key="KeyE">사용</button><button data-key="hit">주먹</button><button data-key="Escape">Ⅱ</button></div></section>
-<section id="prologue" hidden>
-  <div id="caption"><small>✦　12.24　 ·　 SEOUL</small><h1>성탄 전야</h1></div>
-  <div id="choice"><button id="smash"><kbd>E</kbd>눈사람 부수기</button>
-    <div id="walking">손에 든 눈을 위로 드래그　 ·　 WASD 이동</div></div>
-  <div id="impact"></div>
-</section>
-<section id="blackout"></section>
-<section id="menu" hidden><small id="tag">✦　12.24　·　SEOUL　·　21:00</small><h1 id="title">Homeless<br>Christmas</h1><p id="story">아우라 30 미만이면 말을 건 상대가 주먹을 날립니다.<br>음수가 되면 가만히 있어도 쫓아옵니다.<br>재롱과 버스킹으로 아우라를 올려 근육을 키우세요.</p><button id="start">거리로 나가기　→</button><button id="again" hidden>처음부터 다시</button><div id="guide">WASD 이동　 Shift 달리기　 Space 점프　 E 줍기·사용　 F 대화　 좌클릭 공격　 우클릭 던지기　 Esc 일시정지</div></section>
-<script type="module" src="/main.js"></script></body></html>
+<html lang="ko">
+<head>
+  <meta charset="utf-8">
+  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
+  <link rel="icon" href="data:,">
+  <title>노숙귀환 · 성탄 전야</title>
+  <link rel="stylesheet" href="/story.css">
+</head>
+<body>
+  <svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" aria-hidden="true" class="symbols">
+    <symbol id="holly" viewBox="0 0 63 43">
+      <path fill="#50ab7e" stroke="#143938" stroke-width="2.6" d="M28 31Q4 28 7 16Q13 16 10 3Q22 11 25 6Q35 11 28 31Z"/>
+      <path fill="#308666" stroke="#143938" stroke-width="2.6" d="M29 32Q32 12 44 15Q46 19 60 11Q56 24 61 26Q51 38 29 32Z"/>
+      <path fill="none" stroke="#143938" stroke-width="2" d="m18 14 10 16 22-9"/>
+      <g fill="#ed4343" stroke="#551f2a" stroke-width="2.4">
+        <circle cx="26" cy="25" r="7"/><circle cx="37" cy="32" r="7"/><circle cx="22" cy="34" r="7"/>
+      </g>
+      <path stroke="#fff3ce" stroke-width="3" stroke-linecap="round" d="M24 22h1m10 7h1m-17 3h1"/>
+    </symbol>
+    <symbol id="star" viewBox="0 0 48 48">
+      <path fill="#e79533" stroke="#30252b" stroke-width="2.5" d="M20 6Q24-2 28 6L33 15 43 17Q50 18 44 25L37 32 38 42Q38 48 30 44L23 40 12 45Q5 47 7 39L9 30 3 22Q-1 15 7 15L15 14Z"/>
+      <path fill="#ffda6c" d="M21 6Q24 0 27 7L32 16 42 18Q47 19 42 23L34 29 36 39Q37 43 31 40L23 35 12 41Q7 43 9 37L11 28 4 20Q1 16 8 16L16 15Z"/>
+      <path fill="none" stroke="#fff5c9" stroke-linecap="round" stroke-width="3" d="M11 19 19 18 23 10"/>
+    </symbol>
+    <symbol id="watch" viewBox="0 0 24 24">
+      <circle cx="12" cy="14" r="8.2"/><path d="M10 2h4m-2 0v3m7 3 1.8-2M12 9v5l3 1.6"/>
+    </symbol>
+    <symbol id="crowd" viewBox="0 0 24 24">
+      <circle cx="9" cy="8" r="3.4"/><path d="M2 20v-2a7 5 0 0 1 14 0v2Zm13-15a3.5 3.5 0 0 1 .5 6.8M18 14q4 1 4 5h-3"/>
+    </symbol>
+    <symbol id="moon" viewBox="0 0 24 24">
+      <path d="M21 15A9 9 0 0 1 9 3a9.3 9.3 0 1 0 12 12Z" fill="currentColor" stroke="none"/>
+      <path d="M17 3v6m-3-3h6"/>
+    </symbol>
+    <symbol id="pause" viewBox="0 0 24 24">
+      <path d="M8 5v14m8-14v14" stroke-width="4"/>
+    </symbol>
+    <symbol id="arrow" viewBox="0 0 24 24">
+      <path d="M4 12h16m-6-6 6 6-6 6"/>
+    </symbol>
+    <symbol id="mouse" viewBox="0 0 24 24">
+      <rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 3v6M5 10h14"/>
+    </symbol>
+    <symbol id="jump" viewBox="0 0 24 24">
+      <path d="M4 21h16M12 17V3m-7 7 7-7 7 7"/>
+    </symbol>
+    <symbol id="chat" viewBox="0 0 24 24">
+      <path d="M6 17Q2 16 2 11V9Q2 4 9 4h6q7 0 7 6v1q0 6-8 6h-2l-6 4zM8 10h.2m3.8 0h.2m3.8 0h.2"/>
+    </symbol>
+    <symbol id="toss" viewBox="0 0 24 24">
+      <circle cx="16.5" cy="7.5" r="5"/><path d="m3 15 5-5m-2 9 6-6m0 7 4-4"/>
+    </symbol>
+    <symbol id="hand" viewBox="0 0 24 24">
+      <path d="M6 18 3 12q-1-4 2-3l3 3V6q0-4 4-3l3 1q5 0 5 5l-2 9ZM7 18l.5 3H18v-3M12 4v4m4-3v4"/>
+    </symbol>
+    <symbol id="interact" viewBox="0 0 24 24">
+      <path d="M7 13V6a1.8 1.8 0 0 1 3.6 0V3.8a1.8 1.8 0 0 1 3.6 0V6a1.8 1.8 0 0 1 3.6 0v2a1.7 1.7 0 0 1 3.4 0v5q0 9-8 9-4 0-7-4l-4-6q-.3-3 2.5-1zM10.6 5v5m3.6-5v5m3.6-3v4"/>
+    </symbol>
+    <symbol id="stamp" viewBox="0 0 82 96">
+      <path fill="#b72b34" d="M0 0h82v96H0Z"/>
+      <path fill="#1e554b" stroke="#ffebc6" stroke-width="2.5" d="M6 6h70v84H6Z"/>
+      <path fill="#fff5d9" d="M12 86q4-22 29-22t29 22Z"/>
+      <circle cx="41" cy="52" r="21" fill="#fff5d9"/>
+      <path d="M21 68q24 6 39-1m-8 4 4 15" fill="none" stroke="#d3323e" stroke-width="7"/>
+      <path fill="#1c2931" d="M15 39 24 37 21 19 51 14 55 31 64 30 66 36 16 45Z"/>
+      <path stroke="#d3323e" stroke-width="5" d="m24 34 30-5"/>
+      <g fill="#1c2931"><circle cx="32" cy="50" r="2.4"/><circle cx="48" cy="48" r="2.4"/></g>
+      <path fill="#ee852f" d="m40 52 13 3-13 3Z"/>
+      <path d="M34 60q7 6 13-1" stroke="#35272d" stroke-width="2" fill="none" stroke-dasharray="2 2"/>
+      <path d="M13 22h5m-2-3v6m45-7h8m-4-4v8m-1 37h7m-3-4v8M11 62h5m-3-3v6" stroke="#fff5d9" stroke-width="2"/>
+    </symbol>
+  </svg>
+
+  <section id="hud" aria-label="게임 화면" hidden>
+    <header>
+      <div id="aura">
+        <div class="score">
+          <svg aria-hidden="true"><use href="#star"/></svg>
+          <span>아우라</span> <b id="auraValue">0</b>
+        </div>
+        <div id="reaction"></div>
+        <div id="audience">
+          <svg class="icon" aria-label="관중"><use href="#crowd"/></svg>
+          <b id="eyes">0명 ×0.5</b>
+          <span>열기</span><meter min="0" max="100" value="0" id="hype" aria-label="관중 열기"></meter><b id="hypeValue">0%</b>
+        </div>
+        <div id="nextLevel" hidden></div>
+        <output id="auraChange"><b id="earned"></b><span id="formula"></span></output>
+      </div>
+      <div id="countdown" aria-label="남은 시간">
+        <svg class="icon" aria-hidden="true"><use href="#watch"/></svg><b id="auraTime">4:00</b>
+      </div>
+      <div id="clock">
+        <span><svg class="icon" aria-hidden="true"><use href="#moon"/></svg><time id="worldTime">21:00</time></span>
+        <b id="wallet">₩0</b>
+      </div>
+      <button id="pauseButton" data-key="Escape" aria-label="일시정지" title="일시정지 (Esc)"><svg class="icon"><use href="#pause"/></svg></button>
+    </header>
+    <aside id="episode" hidden>
+      <div class="sender"><span id="person"></span><svg class="icon" aria-hidden="true"><use href="#watch"/></svg><span id="remaining"></span></div>
+      <div id="eventName"></div>
+      <div id="request"></div>
+      <div id="beat" hidden><span id="pulse"></span></div>
+    </aside>
+    <div id="waypoint" hidden></div>
+    <div id="buskerTag" hidden></div>
+    <div id="scorePop"></div>
+    <div id="dot"></div>
+    <div id="toast" role="status"></div>
+    <div id="flash"></div>
+    <div id="hint"></div>
+    <div id="utilities" hidden>
+      <button data-key="KeyH" aria-label="스쿼트로 골격근량 늘리기"><kbd>H</kbd>운동 <b id="muscle">28.0kg</b></button>
+      <button data-key="KeyO"><kbd>O</kbd>옷가게</button>
+    </div>
+    <div id="acts">
+      <button data-key="KeyB"><kbd>B</kbd>구걸</button>
+      <button data-key="KeyJ"><kbd>J</kbd>재롱</button>
+      <button data-key="KeyK"><kbd>K</kbd>버스킹</button>
+    </div>
+    <div id="onstage"><span id="playing"></span><div id="progress"></div></div>
+    <div id="mouseGuide"><svg class="icon"><use href="#mouse"/></svg>좌클릭 공격 <span>우클릭 던지기</span></div>
+    <div id="touch">
+      <div id="stick"><div id="thumb"></div></div>
+      <button data-key="KeyF"><svg class="icon"><use href="#chat"/></svg>대화</button>
+      <button data-key="Space"><svg class="icon"><use href="#jump"/></svg>점프</button>
+      <button data-key="throw"><svg class="icon"><use href="#toss"/></svg>던지기</button>
+      <button data-key="KeyE"><svg class="icon"><use href="#interact"/></svg>사용</button>
+      <button data-key="hit"><svg class="icon"><use href="#hand"/></svg><span id="attackLabel">주먹</span></button>
+    </div>
+  </section>
+
+  <section id="shop" role="dialog" aria-labelledby="shopName" hidden>
+    <div id="mirror"><span>드래그해서 돌려보기</span></div>
+    <div id="counter">
+      <div>
+        <h2 id="shopName">광장 구제상회</h2>
+        <button id="closeShop">나가기 <kbd>Esc</kbd></button>
+      </div>
+      <p>내 지갑 <strong id="purse"></strong></p>
+      <div id="rack"></div>
+      <p id="shopNotice" role="status"></p>
+      <button id="buy" class="scarf"></button>
+    </div>
+  </section>
+  <section id="prologue" hidden>
+    <div id="caption">
+      <h1>노숙귀환<svg aria-hidden="true"><use href="#holly"/></svg></h1>
+      <p>12월 24일 <span>서울광장</span></p>
+    </div>
+    <div id="choice">
+      <button id="smash" class="scarf"><kbd>E</kbd>눈사람 부수기</button>
+      <div id="walking"></div>
+    </div>
+    <div id="exploreKeys"><kbd>WASD</kbd> 이동 <svg class="icon"><use href="#mouse"/></svg> 드래그로 둘러보기</div>
+    <div id="pauseKey"><kbd>Esc</kbd> 일시정지</div>
+    <div id="impact"></div>
+  </section>
+  <section id="blackout"></section>
+
+  <section id="menu" aria-labelledby="title" data-mode="start" hidden>
+    <article>
+      <div class="postmark" aria-hidden="true">
+        <svg><use href="#stamp"/></svg>
+        <svg viewBox="0 0 82 32"><path d="M0 8q10-9 26 0t28 0 28 0M0 16q10-9 26 0t28 0 28 0M0 24q10-9 26 0t28 0 28 0"/></svg>
+      </div>
+      <div id="tag">12월 24일 밤 9시　서울광장</div>
+      <h1 id="title">노숙귀환</h1>
+      <div id="story">
+        <p id="narrative">자정까지 4분. 사람들 앞에서 재롱을 부리거나 기타를 쳐서 아우라를 모으세요.
+아우라가 30점 미만이면 말을 걸 때 맞고, 음수가 되면 행인들이 쫓아옵니다.</p>
+        <div id="results" hidden>
+          <strong id="finalScore"></strong><span id="neighbors"></span><span id="balance"></span>
+          <div id="condition"></div>
+          <div id="fight"></div>
+        </div>
+      </div>
+      <div class="menuActions">
+        <button id="start" class="scarf"><span id="startLabel">거리로 나가기</span><svg class="icon"><use href="#arrow"/></svg></button>
+        <button id="again" hidden>처음부터 다시</button>
+      </div>
+      <div id="guide">
+        <span><kbd>WASD</kbd> 이동</span><span><kbd>드래그</kbd> 시점</span>
+        <span class="mainKeys"><kbd>Shift</kbd> 달리기</span><span class="mainKeys"><kbd>Space</kbd> 점프</span>
+        <span class="mainKeys"><kbd>E</kbd> 사용</span><span class="mainKeys"><kbd>F</kbd> 대화</span>
+        <span class="mainKeys"><kbd>좌클릭</kbd> 공격</span><span class="mainKeys"><kbd>우클릭</kbd> 던지기</span>
+        <span class="mainKeys"><kbd>B</kbd> 구걸</span><span class="mainKeys"><kbd>J / K</kbd> 공연</span>
+      </div>
+    </article>
+  </section>
+  <script type="module" src="/main.js"></script>
+</body>
+</html>
diff --git a/opening-check.mjs b/opening-check.mjs
index 2c11b9a..b3f8b9a 100644
--- a/opening-check.mjs
+++ b/opening-check.mjs
@@ -1,5 +1,7 @@
 import {chromium} from 'playwright-core'
 import assert from 'node:assert/strict'
+import {tmpdir} from 'node:os'
+import {join} from 'node:path'
 const url=process.env.GAME_URL||'http://127.0.0.1:5173/'
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const errors=[]
@@ -8,7 +10,7 @@ try{
   const page=await browser.newPage(mobile?{viewport:{width:390,height:844},hasTouch:true,isMobile:true}:{viewport:{width:1120,height:700}})
   page.on('pageerror',e=>{console.error(e);errors.push(e)})
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
-  const shot=name=>page.screenshot({path:'/tmp/snow-'+(mobile?'mobile-':'')+name+'.jpg',quality:94})
+  const shot=name=>page.screenshot({path:join(tmpdir(),'snow-'+(mobile?'mobile-':'')+name+'.jpg'),quality:94})
   const phase=name=>page.waitForSelector('#prologue[data-phase='+name+']',{timeout:15000})
   if(process.env.NO_CAST)await page.route(/\/cast\.js(\?.*)?$/,route=>route.fulfill({
     contentType:'application/javascript',body:'export async function loadCast(){}'
@@ -20,8 +22,24 @@ try{
   await page.evaluate(async()=>{
     const prologue=document.querySelector('#prologue')
     window.starts={}
+    // Check the first two timer values, independent of screenshot latency.
+    window.countdown=[]
+    const timer=document.querySelector('#auraTime')
+    const hud=document.querySelector('#hud')
+    const timerObserver=new MutationObserver(()=>{
+      if(hud.hidden)return
+      countdown.push(timer.textContent)
+      if(countdown.length===2)timerObserver.disconnect()
+    })
+    timerObserver.observe(hud,{attributes:true,attributeFilter:['hidden']})
+    timerObserver.observe(timer,{childList:true})
     new MutationObserver(()=>{
       window.starts[prologue.dataset.phase]=performance.now()
+      // Capture the state at the boundary. Taking a screenshot can outlast the kick.
+      if(prologue.dataset.phase==='kick'&&window.view){
+        const snow=view.scene.getObjectByName('Snowman')
+        view.headDetached=snow.visible&&view.scene.getObjectByName('Snowman head').parent!==snow
+      }
     }).observe(prologue,{attributes:true,attributeFilter:['data-phase']})
     const world=performance.getEntriesByType('resource').find(r=>r.name.includes('/world.js'))
     if(!world)return // A production build bundles the scene.
@@ -74,8 +92,7 @@ try{
   assert.equal(await page.locator('.smalltalk').count(),0)
   if(!process.env.NO_CAST)assert(await page.evaluate(()=>!window.view||view.looking()===17))
   await shot('turn')
-  assert(await page.evaluate(()=>!window.view||view.scene.getObjectByName('Snowman').visible&&
-    view.scene.getObjectByName('Snowman head').parent!==view.scene.getObjectByName('Snowman')))
+  assert(await page.evaluate(()=>!window.view||view.headDetached))
   await page.waitForTimeout(330)
   await shot('kick')
   await phase('stare')
@@ -137,7 +154,9 @@ try{
   assert.match(await page.locator('#clock').innerText(),/₩0/)
   assert.equal(await page.locator('#auraValue').innerText(),'0')
   assert.match(await page.locator('#eyes').innerText(),/명.*×/)
-  assert.match(await page.locator('#auraTime').innerText(),/^3:5/)
+  const [start,firstTick]=await page.evaluate(()=>window.countdown)
+  assert.equal(start,'4:00')
+  assert.match(firstTick,/^3:5\d$/)
   if(mobile)await page.tap('[data-key=KeyE]')
   else await page.keyboard.press('e')
   await page.waitForFunction(()=>document.querySelector('#hint').textContent.includes('눈덩이 내려놓기'))
diff --git a/opening.js b/opening.js
index 4a4c84d..705a9ae 100644
--- a/opening.js
+++ b/opening.js
@@ -126,7 +126,7 @@ export function opening({crowd,items,move,keys,stick,sound,rustle,getAudio,finis
     }
     const near=distanceToSnow()<=reach
     $('smash').hidden=!near
-    const hint=near?'손에 든 눈을 위로 드래그　 ·　 WASD 이동':'눈사람 가까이 다가가세요'
+    const hint=near?'위로 드래그해서 눈사람 꾸미기':'눈사람 가까이 다가가세요'
     if($('walking').textContent!==hint)$('walking').textContent=hint
     cam.position.copy(eye);cam.position.y+=.018*Math.sin(step)+.006*Math.sin(clock*2)
     lens(closeLens())
diff --git a/public/fonts/Jua-OFL.txt b/public/fonts/Jua-OFL.txt
new file mode 100644
index 0000000..4364ff4
--- /dev/null
+++ b/public/fonts/Jua-OFL.txt
@@ -0,0 +1,93 @@
+Copyright 2018 The Jua Project Authors
+
+This Font Software is licensed under the SIL Open Font License, Version 1.1.
+This license is copied below, and is also available with a FAQ at:
+http://scripts.sil.org/OFL
+
+
+-----------------------------------------------------------
+SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
+-----------------------------------------------------------
+
+PREAMBLE
+The goals of the Open Font License (OFL) are to stimulate worldwide
+development of collaborative font projects, to support the font creation
+efforts of academic and linguistic communities, and to provide a free and
+open framework in which fonts may be shared and improved in partnership
+with others.
+
+The OFL allows the licensed fonts to be used, studied, modified and
+redistributed freely as long as they are not sold by themselves. The
+fonts, including any derivative works, can be bundled, embedded,
+redistributed and/or sold with any software provided that any reserved
+names are not used by derivative works. The fonts and derivatives,
+however, cannot be released under any other type of license. The
+requirement for fonts to remain under this license does not apply
+to any document created using the fonts or their derivatives.
+
+DEFINITIONS
+"Font Software" refers to the set of files released by the Copyright
+Holder(s) under this license and clearly marked as such. This may
+include source files, build scripts and documentation.
+
+"Reserved Font Name" refers to any names specified as such after the
+copyright statement(s).
+
+"Original Version" refers to the collection of Font Software components as
+distributed by the Copyright Holder(s).
+
+"Modified Version" refers to any derivative made by adding to, deleting,
+or substituting -- in part or in whole -- any of the components of the
+Original Version, by changing formats or by porting the Font Software to a
+new environment.
+
+"Author" refers to any designer, engineer, programmer, technical
+writer or other person who contributed to the Font Software.
+
+PERMISSION & CONDITIONS
+Permission is hereby granted, free of charge, to any person obtaining
+a copy of the Font Software, to use, study, copy, merge, embed, modify,
+redistribute, and sell modified and unmodified copies of the Font
+Software, subject to the following conditions:
+
+1) Neither the Font Software nor any of its individual components,
+in Original or Modified Versions, may be sold by itself.
+
+2) Original or Modified Versions of the Font Software may be bundled,
+redistributed and/or sold with any software, provided that each copy
+contains the above copyright notice and this license. These can be
+included either as stand-alone text files, human-readable headers or
+in the appropriate machine-readable metadata fields within text or
+binary files as long as those fields can be easily viewed by the user.
+
+3) No Modified Version of the Font Software may use the Reserved Font
+Name(s) unless explicit written permission is granted by the corresponding
+Copyright Holder. This restriction only applies to the primary font name as
+presented to the users.
+
+4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
+Software shall not be used to promote, endorse or advertise any
+Modified Version, except to acknowledge the contribution(s) of the
+Copyright Holder(s) and the Author(s) or with their explicit written
+permission.
+
+5) The Font Software, modified or unmodified, in part or in whole,
+must be distributed entirely under this license, and must not be
+distributed under any other license. The requirement for fonts to
+remain under this license does not apply to any document created
+using the Font Software.
+
+TERMINATION
+This license becomes null and void if any of the above conditions are
+not met.
+
+DISCLAIMER
+THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
+EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
+MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
+OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
+COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
+INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
+DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
+FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
+OTHER DEALINGS IN THE FONT SOFTWARE.
diff --git a/scoreboard.js b/scoreboard.js
index 068e5ce..145c02d 100644
--- a/scoreboard.js
+++ b/scoreboard.js
@@ -7,29 +7,71 @@ function write(id,text){
   const el=$(id)
   if(el.textContent!==text)el.textContent=text
 }
+const touch=matchMedia('(pointer:coarse)')
+let previousHint
+export function renderHint(eventHint,person,label,held){
+  const mobile=touch.matches
+  if(mobile)write('attackLabel',held?'투척':'주먹')
+  const text=eventHint||((person?(mobile?'말 걸기':'F 말 걸기')+'　':'')+(mobile?'':'E ')+label)
+  if(text===previousHint)return
+  previousHint=text
+  // Keep multi-action prompts together and allow wrapping between actions.
+  $('hint').replaceChildren(...text.split('　').map(action=>{
+    const span=document.createElement('span')
+    const key=action.match(/^[EF](?= )/)
+    if(key){
+      const cap=document.createElement('kbd')
+      cap.textContent=key[0]
+      span.append(cap,action.slice(1))
+    }else span.textContent=action
+    return span
+  }))
+}
+let popup
+export function scoreBeat(r,unlockedName=""){
+  if(!r.points)return false
+  const unlock=!!unlockedName
+  const pop=$('scorePop')
+  const gain=r.points>0
+  pop.classList.toggle('loss',!gain)
+  pop.textContent=(unlock?unlockedName+' 각성!':r.label)+'  '+(gain?'+':'')+fmt(r.points)
+  popup?.cancel()
+  const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
+  popup=pop.animate(reduced?[{opacity:1},{opacity:0}]:[
+    {opacity:0,scale:.6,translate:'0 10px'},
+    {opacity:1,scale:1.13,translate:'0 0',offset:.13},
+    {opacity:1,scale:1,translate:'0 -6px',offset:.57},
+    {opacity:0,scale:1,translate:'0 -34px'}
+  ],{duration:unlock?1750:1080,easing:'ease-out'})
+  return unlock
+}
 export function renderAura(aura,state,remaining){
   const seconds=Math.max(0,Math.ceil(remaining)),hype=Math.round(aura.hype*100)
   write('auraTime',Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'))
+  $('countdown').classList.toggle('last',seconds<=30)
   // Rounding 29.9 up to 30 would make a dangerous conversation look safe.
-  write('auraValue',Math.floor(aura.score).toLocaleString())
+  const total=Math.floor(aura.score).toLocaleString()
+  write('auraValue',total)
+  $('aura').classList.toggle('large',total.length>=5)
   const hostile=aura.score<0,risky=aura.score<talkThreshold
   $('reaction').classList.toggle('hostile',hostile)
   $('reaction').classList.toggle('risky',risky)
-  write('reaction',hostile?'행인 추격 중':risky?'대화 위험 · '+talkThreshold+'점 미만':'대화 가능')
+  write('reaction',hostile?'행인 추격 중':risky?talkThreshold+'점 미만 대화 위험':'대화 가능')
   write('eyes',aura.watchers+'명  ×'+fmt(aura.multiplier))
   write('hypeValue',hype+'%')
   if($('hype').value!==hype)$('hype').value=hype
   const r=aura.recent
-  let detail=''
+  let detail='',formula=''
   if(r){
     const contexts=r.context.labels.join(' · ')
-    detail=r.label+'  '+(r.points>0?'+':'')+fmt(r.points)+'  ·  '+r.base+' × '+fmt(r.audience)+' × '+
-      fmt(r.context.multiplier)+' × '+Math.round(r.fresh*100)+'%'+(contexts?'  ·  '+contexts:'')
+    detail=r.label+'  '+(r.points>0?'+':'')+fmt(r.points)+(contexts?'  ·  '+contexts:'')
+    formula=r.base+' × '+fmt(r.audience)+' × '+fmt(r.context.multiplier)+' × '+Math.round(r.fresh*100)+'%'
   }else if(seconds){
     const labels=situation(state).labels
     if(aura.perSecond)labels.push('관심 유지  +'+fmt(aura.perSecond)+'/초')
     detail=labels.join('  ·  ')
   }
   $('auraChange').classList.toggle('loss',r?.points<0)
-  write('auraChange',detail)
+  write('earned',detail)
+  write('formula',formula)
 }
diff --git a/smalltalk.js b/smalltalk.js
index 32813de..5b2de96 100644
--- a/smalltalk.js
+++ b/smalltalk.js
@@ -107,7 +107,8 @@ export function smalltalk(crowd,overlay,getAudio){
       // Keep the snowman's face, title and controls clear, even while looking around.
       if(!voice||used.length>=(cam.aspect<.8?1:2)||v.z>1||v.z<0||distance>6)continue
       const portrait=cam.aspect<.8
-      const margin=portrait?57:83
+      // Reserve the width of a full line, including the speech bubble padding.
+      const margin=T.MathUtils.clamp(innerWidth*.08,portrait?68:83,108)
       const anchor=(1+v.x)*innerWidth/2,y=(1-v.y)*innerHeight/2
       const x=portrait?T.MathUtils.clamp(anchor,margin,innerWidth-margin):anchor
       if(x<margin||x>innerWidth-margin||anchor<0||anchor>innerWidth||y<46||y>innerHeight*.67||
diff --git a/story.css b/story.css
index 3fced3d..a99f4a7 100644
--- a/story.css
+++ b/story.css
@@ -1,136 +1,487 @@
+@font-face {
+  font-family: Jua;
+  src: url("/fonts/Jua-Regular.ttf") format("truetype");
+  font-display: swap;
+}
+:root {
+  --cream:#fff5d9;
+  --gold:#ffda80;
+  --ink:#19242e;
+  --pine:#175648;
+  --red:#c62736;
+  --paper:#fff1d2;
+  --display:Jua,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;
+  --edge:clamp(18px,2.6vw,46px);
+  --top:max(20px,env(safe-area-inset-top));
+  --bottom:max(22px,env(safe-area-inset-bottom));
+  --shadow:0 2px 1px #101726, 0 0 6px #101726;
+}
+* { box-sizing:border-box; user-select:none; -webkit-user-select:none; -webkit-tap-highlight-color:transparent }
+body { margin:0; overflow:hidden; background:#10172c; color:var(--cream); font:600 15px/1.4 "Apple SD Gothic Neo","Malgun Gothic",sans-serif }
+canvas,section { position:fixed; inset:0; touch-action:none }
+section { pointer-events:none }
+button {
+  padding:0; color:inherit; font:inherit; background:none; border:0;
+  pointer-events:auto; cursor:pointer; touch-action:none;
+}
+button:focus-visible { outline:3px solid #ffcc54; outline-offset:4px }
+button:active { translate:0 2px }
+[hidden],#toast:empty,#hint:empty,#auraChange:has(#earned:empty),#narrative:empty { display:none!important }
+.symbols { position:absolute; pointer-events:none }
+.icon { width:1.25em; height:1.25em; stroke:currentColor; fill:none; stroke-width:2; stroke-linecap:round; stroke-linejoin:round }
+kbd {
+  display:inline-grid; place-items:center; min-width:1.7em; height:1.72em; padding:0 .36em;
+  border-radius:5px; font:800 .82em/1 Arial,sans-serif; color:var(--ink); text-shadow:none;
+  background:var(--cream); box-shadow:0 2px #c1a585,0 3px 3px #0e0f1b80;
+}
+
+/* A pair of knitted stripes like the ones on the snowman's scarf. */
+.scarf {
+  position:relative; isolation:isolate; display:inline-flex; align-items:center; justify-content:center;
+  gap:.52em; min-height:2.6em; padding:.45em 1.55em; color:#fff9e8;
+  font:400 clamp(20px,1.76vw,29px)/1.15 var(--display); white-space:nowrap;
+  filter:drop-shadow(0 4px 0 #751929) drop-shadow(0 4px 6px #16111b59);
+  text-shadow:0 2px #8d1926; transition:transform .13s,filter .13s;
+}
+.scarf::before,.scarf::after {
+  position:absolute; content:""; inset:0; z-index:-1;
+  clip-path:polygon(0 4%,40% 2%,100% 0,99% 23%,100% 49%,99% 77%,100% 97%,58% 100%,0 98%,1% 75%,0 52%,1% 27%);
+}
+.scarf::before {
+  background:linear-gradient(96deg,transparent 11px,#ffe7bc 11px 15px,transparent 15px 19px,#ffe7bc 19px 21px,transparent 21px),
+    linear-gradient(96deg,transparent calc(100% - 21px),#ffe7bc calc(100% - 21px) calc(100% - 19px),transparent calc(100% - 19px) calc(100% - 15px),#ffe7bc calc(100% - 15px) calc(100% - 11px),transparent calc(100% - 11px)),
+    var(--red);
+}
+.scarf::after { inset:5px 0 4px; border-block:1.5px dashed #ffad8077 }
+.scarf kbd { color:#922431; min-width:1.65em; height:1.65em; font-size:.74em }
+.scarf .icon { width:1em; height:1em; stroke-width:2.6 }
+@media (hover:hover) {
+  .scarf:hover { transform:rotate(-1deg) translateY(-2px); filter:drop-shadow(0 5px #781725) drop-shadow(0 6px 7px #16111b55) brightness(1.1) }
+}
+
+/* The opening keeps its centre free for the two sets of hands. */
+#prologue {
+  background:linear-gradient(0deg,#080e21d9,transparent 22%),radial-gradient(ellipse at center,transparent 50%,#070d224f);
+}
+#prologue:not([data-phase="explore"]) > :not(#impact,.smalltalk) { display:none }
+#caption { position:absolute; top:var(--top); left:var(--edge); transform:rotate(-4deg); text-align:center }
+#caption h1 {
+  position:relative; margin:.16em 0 0; font:400 clamp(44px,min(5.65vw,9vh),96px)/1 var(--display);
+  color:#fff4d5; letter-spacing:-.05em; white-space:nowrap; word-spacing:-.04em;
+  -webkit-text-stroke:.10em #152430; paint-order:stroke fill;
+  text-shadow:0 .056em #a82a36,0 .10em #132432;
+  filter:drop-shadow(0 3px 2px #0b102589);
+}
+#caption svg { position:absolute; width:.84em; height:.58em; top:-.15em; right:-.68em; transform:rotate(22deg) }
+#caption p {
+  margin:.38em 0 0; font:400 clamp(14px,1.4vw,22px)/1.1 var(--display); text-shadow:var(--shadow);
+  color:var(--gold); word-spacing:.1em;
+}
+#caption p span::before { content:""; display:inline-block; vertical-align:middle; width:.25em; height:.25em; margin:0 .68em .14em .44em; background:currentColor; border-radius:50% }
+#choice,#hint,#onstage,#toast,#countdown {
+  position:absolute; left:50%; transform:translateX(-50%); text-align:center; width:max-content;
+}
+#choice { bottom:var(--bottom) }
+#walking { margin-top:15px; font:400 clamp(15px,1.35vw,20px)/1.2 var(--display); text-shadow:var(--shadow) }
+#smash[hidden] + #walking { padding:10px 14px; background:#111e2cdb; border-radius:5px }
+#exploreKeys,#pauseKey,#mouseGuide,#acts {
+  display:flex; align-items:center; gap:9px; position:absolute; bottom:var(--bottom); font-size:14px; text-shadow:var(--shadow)
+}
+#exploreKeys,#acts { left:var(--edge) }
+#pauseKey,#mouseGuide { right:var(--edge) }
+#exploreKeys .icon { margin-left:10px }
+.smalltalk {
+  position:absolute; top:0; left:0; white-space:nowrap; padding:.48em .84em;
+  border-radius:49% 43% 45% 38% / 35% 45% 42% 50%;
+  color:var(--ink); background:var(--cream); font:400 clamp(15px,1.4vw,21px)/1.16 var(--display);
+  filter:drop-shadow(0 2px 0 #273041) drop-shadow(0 2px 3px #1710296b);
+}
+.smalltalk::after {
+  content:""; position:absolute; bottom:-7px; left:calc(50% - 6px + var(--tail,0px));
+  border:6px solid transparent; border-top:10px solid var(--cream); border-bottom:0; transform:skewX(-18deg);
+}
+#impact { position:absolute; inset:0; opacity:0; background:radial-gradient(ellipse,transparent 21%,#6d0b20ba 80%,#21010a) }
+#blackout { background:black; opacity:0 }
+#blackout.wake { transition:opacity .82s }
+
+/* Read score and time on one scan, with the open street between them. */
+#hud {
+  background:linear-gradient(#091322e6,transparent min(175px,26vh)),linear-gradient(0deg,#07111fde,transparent min(135px,22vh));
+  text-shadow:var(--shadow); font-variant-numeric:tabular-nums;
+}
+header {
+  position:absolute; top:var(--top); inset-inline:var(--edge); display:flex; align-items:flex-start;
+  gap:18px; font:400 20px/1.1 var(--display); white-space:nowrap;
+}
+header b { font-weight:inherit }
+#aura { display:grid; grid-template-columns:auto 1fr; align-items:center; column-gap:14px; row-gap:6px; margin-right:auto }
+.score,#audience,#clock,#clock span,#countdown,.sender { display:flex; align-items:center }
+.score { gap:7px; color:var(--gold); font-size:22px }
+.score svg { width:1.6em; height:1.6em; transform:rotate(-10deg); filter:drop-shadow(0 2px 2px #0915228c) }
+#auraValue { color:var(--cream); font-size:1.78em }
+#reaction { font-size:16px; color:#b8f8d7 }
+#reaction::before { content:""; display:inline-block; width:1px; height:.8em; margin-right:12px; background:#fff8 }
+#reaction.risky { color:var(--gold) }
+#reaction.hostile { color:#ff958b }
+#audience { grid-column:1/-1; gap:7px; font-size:17px }
+#audience span { margin-left:12px }
+#hype { width:80px; height:9px; appearance:none; border:0; background:#626977; border-radius:1px; transform:skewX(-14deg); mask:repeating-linear-gradient(90deg,#000 0 8%,transparent 8% 10%) }
+#hype::-webkit-meter-bar { border:0; border-radius:0; height:100%; background:#626977 }
+#hype::-webkit-meter-optimum-value { background:var(--gold) }
+#hype::-moz-meter-bar { background:var(--gold) }
+#auraChange { grid-column:1/-1; max-width:min(46vw,520px); font-size:16px; color:var(--gold); line-height:1.34; white-space:pre-wrap; word-break:keep-all }
+#auraChange.loss { color:#ffaba1 }
+#formula { display:block; color:var(--cream); font-size:.91em }
+#countdown { top:1px; gap:7px; font-size:38px; line-height:1; color:#fffae8 }
+#countdown .icon { width:.8em; height:.8em }
+#countdown.last { color:#ffb293 }
+#clock { gap:22px; min-height:42px }
+#clock span { gap:5px }
+#clock .icon { width:1em; height:1em }
+#wallet { color:var(--gold) }
+#pauseButton {
+  display:grid; place-items:center; width:44px; height:44px; border-radius:50%;
+  border:1.5px solid #fff6dd99; background:#101e29a6;
+}
+#pauseButton:hover { background:var(--cream); color:var(--ink) }
+
+/* A note from the person marked on the street. */
 #episode {
-  position:absolute;top:76px;left:19px;width:min(292px,28vw);
-  background:linear-gradient(105deg,#111a32ef,#151b30c9);
-  padding:13px 16px 15px;border-left:3px solid #ffcc74;
-  border-radius:0 14px 14px 0;line-height:1.45;pointer-events:none;
-}
-#person,#remaining{font-size:12px;color:#ffcf80}
-#remaining{float:right;font-variant-numeric:tabular-nums}
-#eventName{font-weight:800;font-size:18px;letter-spacing:-.035em;margin:4px 0}
-#request{font-size:14px;font-weight:500;word-break:keep-all;color:#fffbef}
-#waypoint{position:absolute;transform:translate(-50%,-50%);background:#291b13cc;border:1px solid #ffd777a1;color:#ffda7a;padding:4px 8px;border-radius:18px;font-size:12px}
-#beat{position:relative;height:10px;border-radius:6px;background:linear-gradient(90deg,#334158 29%,#f5b23c 29% 71%,#334158 71%);margin-top:14px}
-#pulse{position:absolute;top:-4px;height:18px;width:4px;background:white;box-shadow:0 0 5px #fff}
-#toast{top:30%;max-width:46vw;word-break:keep-all}
-#story{max-width:min(510px,85vw);word-break:keep-all}
-@media(max-width:760px),(max-height:520px) {
-  #episode{top:53px;left:9px;width:min(270px,75vw);padding:7px 10px}
-  #eventName{font-size:14px;display:inline-block;margin:0 7px}
-  #request,#remaining,#person{font-size:11px}
-  #toast{top:37%;max-width:82vw;font-size:12px}
-  #hint{white-space:normal;width:max-content;max-width:84vw;text-align:center}
-  #title.end{font-size:clamp(21px,6vw,32px)}
-  #story{line-height:1.55}
-}
-@media(max-height:520px){
-  #episode{width:33vw}
-  #menu:has(.end){justify-content:center;padding:4vh 6vw}
-  #menu:has(.end) #story{margin:0;font-size:12px;line-height:1.35}
-  #menu:has(.end) button{padding:8px 14px}
+  position:absolute; right:var(--edge); top:calc(var(--top) + 72px);
+  width:clamp(245px,22vw,330px); padding:15px 18px 17px;
+  color:var(--ink); text-shadow:none; background:var(--paper);
+  box-shadow:0 3px 0 #d9bc91,0 6px 14px #0a0c1c40; transform:rotate(1.2deg);
+  border-radius:2px; word-break:keep-all;
+}
+#episode::before {
+  content:""; position:absolute; top:-7px; left:calc(50% - 35px); width:70px; height:15px; transform:rotate(-5deg);
+  background:repeating-linear-gradient(113deg,#c82c38 0 8px,#ffe0ac 8px 12px); opacity:.92;
+}
+.sender { gap:4px; font:400 15px/1.2 var(--display); color:#9f3030 }
+#person { margin-right:auto; color:var(--pine) }
+.sender .icon { width:1em; height:1em }
+#eventName { margin:6px 0 4px; font:400 23px/1.1 var(--display) }
+#request { font-size:14px; line-height:1.52; letter-spacing:-.035em }
+#beat { position:relative; height:10px; border-radius:2px; background:linear-gradient(90deg,#344552 29%,#efa92f 29% 71%,#344552 71%); margin-top:12px }
+#pulse { position:absolute; top:-4px; height:18px; width:4px; background:#fff; box-shadow:0 0 0 1px #1119 }
+#waypoint {
+  position:absolute; transform:translate(-50%,-50%); color:var(--gold); padding:3px 7px; font:400 16px/1.1 var(--display);
+  background:#111a24e8; border-radius:4px; white-space:nowrap;
 }
+#waypoint:not(.offscreen)::after {
+  content:""; position:absolute; left:calc(50% - 5px); bottom:-6px; border:5px solid transparent;
+  border-top:6px solid var(--gold); border-bottom:0; filter:drop-shadow(0 1px 1px #131626);
+}
+#dot { position:absolute; left:50%; top:50%; transform:translate(-50%,-50%); border-radius:50%; border:1px solid #222b; width:7px; height:7px; background:white }
+#flash { position:absolute; inset:0; box-shadow:inset 0 0 15vw #ff001d; opacity:0 }
+#toast,#onstage,#hint {
+  font:400 19px/1.38 var(--display); background:#0e1b29ec; padding:10px 18px;
+  border-radius:5px; white-space:pre-line; word-break:keep-all;
+}
+#toast { top:23%; max-width:42vw }
+#hint,#onstage { bottom:var(--bottom); display:flex; align-items:center; justify-content:center; gap:16px }
+#hint span { white-space:nowrap }
+#hint kbd { vertical-align:2px; margin-right:4px }
+#acts { gap:6px }
+#acts button {
+  display:flex; align-items:center; gap:.5em; min-height:46px; padding:0 .5em;
+  font:400 18px/1 var(--display); border-radius:5px; text-shadow:var(--shadow);
+}
+@media (hover:hover) { #acts button:hover { background:var(--red) } }
+#acts button:active { background:var(--red) }
+#mouseGuide { min-height:46px }
+#mouseGuide span { margin-left:8px }
+#touch,#prologue #stick,#onstage,.performing :is(#acts,#hint,#dot,#mouseGuide) { display:none }
+.performing #onstage { display:block; overflow:hidden }
+#progress { position:absolute; left:0; bottom:0; height:4px; background:var(--gold) }

-#acts,#onstage{
-  position:absolute;bottom:24px;left:50%;transform:translateX(-50%);
-  background:#10172ee6;border:1px solid #fff3;border-radius:24px;
-  white-space:nowrap;display:flex;padding:5px;gap:4px
-}
-#acts button{background:transparent;padding:6px 11px;font-size:14px;box-shadow:none;color:#fff4dd}
-#acts button:hover,#acts button:active{background:#982336}
-#acts kbd{font:700 13px system-ui;border:1px solid #ffdb8390;color:#ffdb83;border-radius:5px;padding:1px 5px;margin-right:7px}
-#onstage,.performing #acts,.performing #hint,.performing #dot{display:none}
-.performing #onstage{display:block;overflow:hidden;font-size:14px;padding:12px 22px}
-#progress{position:absolute;left:0;bottom:0;height:3px;background:#ffce76}
-@media(pointer:coarse){
-  #acts{bottom:calc(9% + 115px);left:4%;transform:none;padding:2px;gap:0}
-  #acts button{font-size:12px;padding:12px 8px}
-  #acts kbd{display:none}
-  .performing #onstage{bottom:calc(6% + 190px);font-size:12px}
-}
-@media(pointer:coarse) and (orientation:landscape){
-  #acts{left:50%;bottom:14px;transform:translateX(-50%)}
-  .performing #onstage{bottom:14px}
+/* Pause and results are printed on the same Christmas postcard. */
+#menu {
+  background:linear-gradient(90deg,#0a1426c9,#0a14263d 85%); display:flex; overflow:auto;
+  pointer-events:auto; touch-action:pan-y; padding:5vh 7vw;
 }
+#menu article {
+  position:relative; margin-block:auto; width:min(514px,100%); background:var(--paper); color:var(--ink);
+  padding:38px 36px 32px; box-shadow:0 3px #d1b795,0 16px 44px #070b1d4d; border-radius:3px;
+  word-break:keep-all;
+}
+#menu article::before,#menu article::after {
+  content:""; position:absolute; inset:3px 3px auto; height:7px;
+  background:repeating-linear-gradient(120deg,var(--red) 0 16px,transparent 16px 24px,var(--pine) 24px 40px,transparent 40px 48px);
+}
+#menu article::after { bottom:3px; top:auto }
+.postmark { position:absolute; width:74px; height:86px; top:28px; right:26px; transform:rotate(7deg) }
+.postmark svg:first-child { width:100%; height:100%; outline:3px dotted #b72b34; outline-offset:-1px }
+.postmark svg+svg { position:absolute; width:110%; left:-50%; top:61%; fill:none; stroke:#1d3035; opacity:.65; stroke-width:2; transform:rotate(-17deg) }
+#tag { color:var(--red); font:400 18px/1.3 var(--display) }
+#title { margin:10px 65px 18px 0; font:400 clamp(36px,4.2vw,50px)/1.08 var(--display); letter-spacing:-.035em; color:var(--pine); text-wrap:balance }
+[data-mode="start"] #title { font-size:clamp(52px,6vw,75px); line-height:.89; letter-spacing:-.04em; transform:rotate(-3deg); transform-origin:left; margin-top:18px }
+#story { line-height:1.72 }
+#narrative { margin:0; white-space:pre-line; text-wrap:pretty }
+#results { display:flex; align-items:center; flex-wrap:wrap; gap:4px 16px; border-block:1px dashed #ac9c7e; padding:14px 0; margin-top:14px; font:400 17px/1.32 var(--display) }
+#finalScore { color:var(--red); font:400 24px/1.25 var(--display) }
+#fight { width:100%; color:#46534f; font-size:15px }
+.menuActions { display:flex; align-items:center; gap:22px; margin:22px 0 6px }
+#start { font-size:21px }
+#again { color:#354a46; text-decoration:underline; text-underline-offset:5px; font:400 17px var(--display); min-height:44px }
+#again:hover { color:var(--red) }
+#guide { display:grid; grid-template-columns:repeat(4,auto); gap:10px 7px; margin-top:26px; color:#47534f; font-size:13px }
+#guide kbd { font:inherit; color:var(--pine); background:none; border:1px solid #797e69; box-shadow:none; padding:0 .24em; border-radius:3px }
+[data-mode="intro"] #guide { display:flex; gap:18px }
+[data-mode="intro"] .mainKeys,[data-mode="end"] #guide { display:none }

-#prologue{background:linear-gradient(0deg,#080e23cf,transparent 25%),radial-gradient(ellipse at center,transparent 47%,#070d224f)}
-#caption{position:absolute;left:4vw;top:5vh;text-shadow:0 2px 12px #030719,0 1px 3px #030719}
-#caption h1{font:800 clamp(28px,3.8vw,62px)/1.13 system-ui;letter-spacing:-.07em;margin:6px 0}
-#caption small{font:700 clamp(10px,1.1vw,13px) Georgia,serif;letter-spacing:.19em}
-#choice{position:absolute;text-align:center;bottom:3vh;left:50%;transform:translateX(-50%);white-space:nowrap}
-#smash{background:linear-gradient(#d22e3e,#a91330);border:1px solid #ffcd91;color:#fff6dc;
-  font-size:clamp(16px,1.55vw,21px);letter-spacing:-.04em;padding:14px 30px;
-  box-shadow:0 3px 0 #611527,0 5px 22px #18061291;transition:transform .15s,filter .15s}
-#smash:hover{transform:translateY(-2px);filter:brightness(1.15)}
-#smash:active{transform:translateY(2px)}
-#smash kbd{display:inline-block;vertical-align:2px;margin-right:12px;padding:2px 7px;
-  font:800 14px system-ui;color:#8a1823;background:#ffedcd;border-radius:5px;box-shadow:0 2px 0 #d68768}
-#walking{font-size:13px;font-weight:600;color:#fff6eb;text-shadow:0 1px 4px #01020b;margin-top:17px}
-#prologue:not([data-phase="explore"]) :is(#caption,#choice,#stick),#prologue #stick{display:none}
-#impact{position:absolute;inset:0;opacity:0;background:radial-gradient(ellipse,transparent 21%,#6d0b20ba 80%,#21010a)}
-#blackout{background:black;opacity:0}
-#blackout.wake{transition:opacity .82s}
-#reaction{color:#9decdd}
-#reaction.risky{color:#ffdb89}
-#reaction.hostile{color:#ff9c9c;background:#4e172bef}
-#hud #aura{position:absolute;top:14px;left:50%;transform:translateX(-50%);display:flex;
-  background:linear-gradient(100deg,#10172ef5,#161c38e6);padding:10px 0;border:1px solid #f4db9845;
-  font-variant-numeric:tabular-nums;box-shadow:0 4px 14px #10172e38}
-#aura span{padding:0 18px;display:block;font-size:10px;letter-spacing:.12em;white-space:nowrap;color:#bec8e0}
-#aura span+span{border-left:1px solid #ffffff24}
-#aura span:first-child{min-width:90px}
-#aura b{display:block;font-size:18px;letter-spacing:0;color:#fffbec;line-height:1.23;margin-top:3px}
-#aura #auraValue{color:#ffdb89}
-#aura #eyes{color:#9decdd}
-#aura #hypeValue{font-size:13px;color:#ffaaa0;display:inline;margin-left:8px}
-#hype{display:block;margin-top:7px;width:81px;height:7px;appearance:none;border:0;background:#41425b;border-radius:10px}
-#hype::-webkit-meter-bar{height:7px;background:#41425b;border:0}
-#hype::-webkit-meter-optimum-value{background:linear-gradient(90deg,#ffb75b,#ff566c);border-radius:10px;transition:width .2s}
-#hype::-moz-meter-bar{background:#ff8066}
-#auraChange{position:absolute;top:calc(100% + 6px);left:50%;transform:translateX(-50%);white-space:pre;
-  background:#10172edb;color:#ffe1a0;border-radius:12px;font-size:13px;padding:6px 12px}
-#auraChange.loss{color:#ff9c9c}
-#auraChange:empty{display:none}
-@media(max-width:895px){
-  #hud header{padding:8px;gap:4px;font-size:11px}
-  #hud header div{padding:6px 8px;border-radius:10px}
-  #hud #aura{top:42px;padding:7px 0}
-  #aura span{font-size:9px;padding:0 clamp(7px,2.6vw,14px)}
-  #aura span:first-child{min-width:64px}
-  #aura b{font-size:14px}
-  #aura #hypeValue{font-size:10px;margin-left:4px}
-  #hype{width:62px}
-  #auraChange{font-size:11px}
-  #episode{top:128px}
-  #reaction,#clock{max-width:48vw}
-}
-@media(max-height:520px){
-  #hud #aura{top:5px;padding:5px 0}
-  #hud header{padding:6px;font-size:10px}
-  #hud header div{max-width:20vw;padding:5px}
-  #hud #aura{max-width:none}
-  #episode{top:84px}
-}
-#toast{white-space:pre-line}
-@media(pointer:coarse){
-  #prologue[data-phase="explore"] #stick{display:grid;transform:translateZ(0)}
-  #smash kbd,#walking{display:none}
-  #choice{bottom:calc(9% + 31px)}
-  #smash{padding:13px 23px}
-}
-@media(pointer:coarse) and (max-width:430px){
-  #choice{bottom:max(12px,env(safe-area-inset-bottom))}
-  #prologue #stick{bottom:max(82px,10vh)}
+@media (max-width:1050px) {
+  #mouseGuide,#pauseKey { display:none }
+  #exploreKeys { font-size:12px }
+  #acts { gap:0 }
+  #acts button { font-size:16px }
+  #toast { max-width:38vw }
+  #episode { width:233px; padding:13px }
+  #eventName { font-size:21px }
+  #request { font-size:13px }
+  #hint { bottom:calc(var(--bottom) + 46px) }
+}
+@media (max-width:800px),(max-height:520px) {
+  :root { --edge:max(14px,env(safe-area-inset-left),env(safe-area-inset-right)); --top:max(12px,env(safe-area-inset-top)); --bottom:max(12px,env(safe-area-inset-bottom)) }
+  #exploreKeys { display:none }
+  #caption h1 { font-size:clamp(33px,7.8vw,44px) }
+  #caption p { font-size:13px }
+  #walking { font-size:14px }
+  .smalltalk { font-size:14px }
+  header { gap:9px; font-size:16px }
+  #aura { row-gap:4px; column-gap:6px }
+  .score { gap:4px; font-size:17px }
+  #reaction { font-size:14px }
+  #reaction::before { margin-right:6px }
+  #audience { gap:4px; font-size:15px }
+  #audience span { margin-left:6px }
+  #hype { width:60px }
+  #auraChange { font-size:14px }
+  #countdown { font-size:29px; gap:3px }
+  #clock { min-height:36px; gap:12px }
+  #pauseButton { width:40px; height:40px }
+  #episode { top:calc(var(--top) + 54px); width:210px; padding:10px 12px 11px }
+  #episode::before { height:10px; top:-5px; width:48px; left:calc(50% - 24px) }
+  #eventName { margin:4px 0 2px; font-size:18px }
+  .sender { font-size:14px }
+  #toast,#hint,#onstage { padding:7px 12px; font-size:16px }
+  #toast { top:33%; max-width:62vw }
+  #mouseGuide,#pauseKey { display:none }
+  #waypoint { font-size:14px }
 }
+@media (max-width:620px) and (min-height:521px),(max-width:540px) {
+  #hud { background:linear-gradient(#071223ef,transparent 26%),linear-gradient(0deg,#07111f88,transparent 29%) }
+  #aura { display:flex; flex-direction:column; align-items:flex-start; gap:1px }
+  .score { font-size:16px }
+  #reaction { font-size:14px }
+  #reaction::before { display:none }
+  #audience { position:absolute; top:51px; left:0; font-size:14px }
+  #auraChange { position:absolute; top:75px; left:0; width:calc(48vw - 2 * var(--edge) - 6px); white-space:normal }
+  #aura.large .score { font-size:14px; min-height:31px }
+  #aura.large .score span { display:none }
+  #formula { font-size:12px }
+  #clock { flex-direction:column; align-items:end; gap:3px; font-size:15px; margin-top:4px }
+  #countdown { font-size:27px }
+  #episode {
+    position:relative; margin:calc(var(--top) + 78px) 0 0 auto; top:auto;
+    width:52vw; padding:9px 10px; transform:rotate(.6deg);
+  }
+  #episode:not([hidden]) ~ #toast { position:relative; top:auto; margin-top:14px }
+  #eventName { font-size:17px }
+  #request { font-size:12px; line-height:1.35 }
+  #toast { top:30%; max-width:90vw }
+  #hint { flex-wrap:wrap; gap:5px 12px; max-width:92vw }
+  #acts { left:50%; transform:translateX(-50%) }
+  .smalltalk { font-size:13px }
+  #menu { padding:20px 4vw; background:#08132894 }
+  #menu article { padding:28px 20px 24px }
+  .postmark { width:50px; height:58px; top:23px; right:20px }
+  #title { font-size:clamp(28px,8.2vw,40px); margin:10px 48px 14px 0 }
+  [data-mode="start"] #title { font-size:clamp(40px,12vw,56px) }
+  #tag { font-size:15px }
+  #story { font-size:14px; line-height:1.55 }
+  #results { gap:5px 12px; font-size:16px }
+  #finalScore { width:100%; font-size:22px }
+  .menuActions { gap:14px }
+  #start { font-size:18px }
+  #again { font-size:15px }
+  #guide { grid-template-columns:repeat(2,auto) }
+}
+@media (max-width:380px) {
+  .score { font-size:14px; min-height:30px }
+  #auraValue { font-size:1.53em }
+  #countdown { font-size:23px; top:3px }
+  #clock .icon { display:none }
+  header { gap:5px }
+  #clock { font-size:14px }
+  #reaction { font-size:13px }
+  #episode { padding:8px }
+}
+@media (pointer:coarse) {
+  #menu #guide,#exploreKeys,#pauseKey,#mouseGuide,#smash kbd,#acts kbd { display:none }
+  :root { --pad:clamp(90px,13vh,112px); --base:max(6vh,env(safe-area-inset-bottom)); --tap:54px }
+  #touch {
+    position:absolute; display:grid; gap:8px; grid-template-columns:repeat(2,var(--tap));
+    bottom:var(--base); right:var(--edge);
+  }
+  #touch button,#stick,#acts button {
+    border:1.5px solid #fffbde99; background:#0e1f2dd9; box-shadow:0 3px 0 #0c142570;
+    font:400 14px/1.05 var(--display);
+  }
+  #touch button { border-radius:50%; width:var(--tap); height:var(--tap); display:grid; align-content:center; justify-items:center; gap:2px }
+  #touch button:last-child { grid-column:2; color:#fff5df; background:#98202de6 }
+  #touch .icon { width:1.42em; height:1.42em }
+  #stick,#prologue[data-phase="explore"] #stick {
+    display:grid; position:fixed; pointer-events:auto; touch-action:none; place-items:center;
+    width:var(--pad); height:var(--pad); border-radius:50%; left:calc(var(--edge) + 8px);
+    bottom:var(--base); background:#0b182868; box-shadow:inset 0 0 0 5px #fcf5d81c;
+  }
+  #thumb { width:42%; height:42%; border-radius:50%; background:#fff5d9df; box-shadow:0 3px 4px #1124 }
+  #acts { left:var(--edge); transform:none; bottom:calc(var(--base) + var(--pad) + 16px); gap:4px }
+  #acts button { min-width:44px; min-height:44px; border-radius:8px; padding:0 6px; justify-content:center }
+  #touch button:active,#acts button:active { background:var(--cream); color:var(--ink); text-shadow:none }
+  #hint,#onstage { bottom:calc(var(--base) + 3 * var(--tap) + 34px); max-width:90vw }
+  #choice { bottom:calc(var(--base) + var(--pad) / 2 - 40px) }
+  #smash { font-size:19px }
+}
+@media (pointer:coarse) and (max-width:620px) {
+  #choice { bottom:var(--bottom) }
+  #prologue[data-phase="explore"] #stick { bottom:calc(var(--bottom) + 97px) }
+  #walking { margin-top:12px }
+}
+@media (max-height:520px) and (orientation:landscape) {
+  :root { --top:max(7px,env(safe-area-inset-top)); --bottom:max(7px,env(safe-area-inset-bottom)); --base:var(--bottom); --pad:86px; --tap:46px }
+  #caption h1 { font-size:34px }
+  #walking { margin-top:10px; font-size:13px }
+  #smash { font-size:17px }
+  #choice { bottom:var(--bottom) }
+  #countdown { font-size:25px }
+  #aura { row-gap:1px }
+  #audience,#reaction { font-size:13px }
+  #episode { width:min(31vw,222px); padding:7px 9px; top:calc(var(--top) + 46px) }
+  #episode::before { display:none }
+  #eventName { font-size:16px; margin:2px 0 }
+  #request { font-size:12px; line-height:1.25 }
+  #toast { top:28%; max-width:34vw; font-size:14px }
+  #hint,#onstage { bottom:calc(var(--bottom) + 48px); max-width:50vw; font-size:14px }
+  #onstage { bottom:var(--bottom) }
+  #acts { left:50%; bottom:var(--bottom); transform:translateX(-50%) }
+  #touch { gap:5px }
+  #touch button { font-size:12px }
+  #menu { padding:10px 5vw }
+  #menu article { width:min(620px,100%); padding:18px 28px 16px }
+  #tag { font-size:15px }
+  .postmark { width:45px; height:52px; top:17px }
+  #title,[data-mode="start"] #title { margin:4px 58px 7px 0; font-size:32px; line-height:1.12; transform:none }
+  #story { font-size:13px; line-height:1.35 }
+  #results { margin-top:6px; padding:6px 0; font-size:15px; gap:3px 12px }
+  #finalScore { width:auto; font-size:18px }
+  #fight { font-size:13px }
+  .menuActions { margin:10px 0 2px }
+  #start { font-size:17px }
+  #guide { margin-top:10px; grid-template-columns:repeat(4,auto); font-size:12px }
+}
+@media (prefers-reduced-motion:reduce) { .scarf { transition:none } }

-#prologue .smalltalk{
-  position:absolute;top:0;left:0;white-space:nowrap;pointer-events:none;
-  padding:7px 13px;border-radius:16px;color:#392938;background:#fff6e4;
-  font:700 clamp(12px,1.12vw,16px)/1.25 system-ui;letter-spacing:-.04em;
-  box-shadow:0 3px 12px #130b2255;
-}
-#prologue .smalltalk::after{
-  content:"";position:absolute;bottom:-6px;left:calc(50% - 6px + var(--tail, 0px));
-  border:6px solid transparent;border-top:7px solid #fff6e4;border-bottom:0;
-}
-@media(max-width:560px){
-  #prologue .smalltalk{font-size:11px;padding:6px 8px}
+#nextLevel { grid-column:1/-1; font-size:15px; color:#ffe0a1 }
+#utilities {
+  position:absolute; display:flex; left:var(--edge); bottom:calc(var(--bottom) + 46px); gap:6px;
+}
+#utilities button {
+  display:flex; align-items:center; gap:.48em; min-height:44px; padding:0 .5em;
+  font:400 17px/1 var(--display); border-radius:5px; text-shadow:var(--shadow)
+}
+#utilities button:is(:hover,:active) { background:var(--pine) }
+#muscle { font-weight:400; color:#b8f8d7 }
+.performing #utilities { display:none }
+#condition { width:100%; color:var(--pine) }
+#scorePop,#buskerTag { position:absolute; white-space:nowrap; text-align:center }
+#scorePop {
+  left:55%; top:43%; opacity:0; color:#ffda59;
+  font:400 clamp(26px,3vw,52px)/1 var(--display); transform:rotate(-7deg);
+  -webkit-text-stroke:.13em #30202a; paint-order:stroke fill; text-shadow:0 .09em #ae3926,0 .15em #301e29;
+}
+#scorePop.loss { color:#ff958b }
+#buskerTag {
+  background:#321820ed; color:#ffe2a1; transform:translate(-50%,-100%); padding:.24em .62em;
+  font:400 clamp(14px,1.5vw,19px)/1.2 var(--display); border-radius:4px; border-bottom:2px solid #e7af61;
+}
+#shop {
+  pointer-events:auto; display:grid; grid-template-columns:1fr min(43vw,430px);
+  align-items:center; padding:4vh 9vw 4vh 5vw;
+  background:radial-gradient(ellipse at 32% 45%,transparent 20%,#0115225e 90%);
+  font:400 18px/1.24 var(--display);
+}
+#mirror { position:relative; height:min(84vh,850px); cursor:grab; touch-action:none }
+#mirror:active { cursor:grabbing }
+#mirror span { position:absolute; top:100%; width:100%; text-align:center; color:#cbe7d2; font-size:16px }
+#counter {
+  background:var(--paper); color:var(--ink); padding:28px 24px 22px; border-radius:3px;
+  max-height:92vh; overflow:auto; touch-action:pan-y; box-shadow:0 5px #b59a77,0 18px 52px #09131d99;
+  border-top:12px solid; border-image:repeating-linear-gradient(110deg,#ae1f30 0 20px,#ffe1a8 20px 40px) 12;
+}
+#counter > div:first-child,#counter p,#rack button { display:flex; align-items:center; justify-content:space-between }
+#shopName { margin:0; font:400 clamp(23px,2.5vw,34px)/1.2 var(--display); color:var(--pine) }
+#closeShop { color:#633f34; min-height:40px; font-size:16px }
+#closeShop kbd { background:#3e4d4b; color:white; box-shadow:none }
+#counter p { margin:10px 0; color:#675540 }
+#purse { font:400 22px/1 var(--display); color:var(--red) }
+#rack { border-block:2px solid #6b6757 }
+#rack button { touch-action:pan-y; width:100%; padding:0 10px; min-height:clamp(45px,7vh,62px); gap:.6em }
+#rack button+button { border-top:1px dashed #ba966a }
+#rack button[aria-pressed=true] { background:#1a564b; color:#fff2c8 }
+#rack i {
+  width:25px; height:24px; background:var(--dye);
+  clip-path:polygon(0 20%,36% 0,44% 12%,57% 12%,65% 0,100% 20%,91% 46%,79% 42%,81% 98%,19% 98%,20% 42%,8% 46%);
+}
+#rack b { margin-left:auto; font-weight:400; font-size:.94em }
+#counter #shopNotice { justify-content:center; text-align:center; font-size:15px; min-height:38px; word-break:keep-all }
+#buy { width:100%; font-size:20px }
+#buy:disabled { cursor:default; filter:grayscale(.86) opacity(.67); transform:none }
+@media(max-width:1050px) {
+  #utilities { gap:0 }
+  #utilities button { font-size:16px }
+  #hint { bottom:calc(var(--bottom) + 94px) }
+  #shop { padding-inline:2vw 4vw; grid-template-columns:1fr min(49vw,380px) }
+}
+@media(max-width:620px) {
+  #nextLevel { display:none }
+  #scorePop { left:50%; top:41%; transform:translateX(-50%) rotate(-6deg) }
+  #utilities { left:50%; transform:translateX(-50%); white-space:nowrap }
+}
+@media(pointer:coarse) {
+  #utilities { left:var(--edge); transform:none; bottom:calc(var(--base) + var(--pad) + 64px); gap:4px }
+  #utilities button {
+    border:1.5px solid #fffbde99; background:#0e1f2dd9; box-shadow:0 3px 0 #0c142570;
+    font:400 14px/1.05 var(--display); padding-inline:6px; border-radius:8px; min-width:52px; justify-content:center;
+  }
+  #utilities kbd,#closeShop kbd { display:none }
+  #hint,#onstage { bottom:calc(var(--base) + var(--pad) + 117px) }
+}
+@media (max-width:650px) and (orientation:portrait) {
+  #shop { grid-template-columns:1fr; grid-template-rows:1fr auto; padding:0 4vw max(12px,env(safe-area-inset-bottom)) }
+  #mirror { height:100%; width:100% }
+  #mirror span { top:20px; left:0; width:80px; font-size:14px; word-break:keep-all }
+}
+@media (max-width:760px),(max-height:625px) {
+  #counter { padding:7px 14px 12px; border-top-width:7px; font-size:16px }
+  #counter p { margin:4px 0 }
+  #counter #shopNotice { font-size:13px; min-height:25px }
+  #rack button { min-height:42px }
+  #shopName { font-size:23px }
+  #purse { font-size:18px }
+  #buy { font-size:16px }
+  #closeShop { min-height:34px; font-size:15px }
+}
+@media (max-height:520px) and (orientation:landscape) {
+  #nextLevel { display:none }
+  #utilities { left:var(--edge); bottom:calc(var(--base) + var(--pad) + 8px); transform:none }
+  #hint,#onstage { bottom:calc(var(--bottom) + 48px) }
+  #utilities button { font-size:14px }
+  #counter { max-height:95vh }
+  #rack button { min-height:36px }
+  #mirror span { top:96%; font-size:13px }
+}
+@media (max-height:520px) and (pointer:fine) {
+  #utilities { bottom:var(--bottom); left:var(--edge) }
 }
diff --git a/ui-check.mjs b/ui-check.mjs
new file mode 100644
index 0000000..3e60d32
--- /dev/null
+++ b/ui-check.mjs
@@ -0,0 +1,73 @@
+import {chromium} from 'playwright-core'
+import {readFile} from 'node:fs/promises'
+import assert from 'node:assert/strict'
+
+// Use the real stylesheet, local font and HUD renderer. No WebGL or server needed.
+const browser=await chromium.launch({channel:'chrome'})
+try{
+  const files=new Map([
+    ['/', ['index.html','text/html']],
+    ['/story.css',['story.css','text/css']],
+    ['/fonts/Jua-Regular.ttf',['public/fonts/Jua-Regular.ttf','font/ttf']],
+    ...['scoreboard','aura','rules','stories'].map(name=>['/'+name+'.js',[name+'.js','text/javascript']])
+  ])
+  for(const [width,height,hasTouch] of [[320,568,true],[390,844,true],[568,320,true],[844,390,true],[960,600,false],[1440,900,false]]){
+    const page=await browser.newPage({viewport:{width,height},hasTouch,isMobile:hasTouch})
+    await page.route('**/*',async route=>{
+      const path=new URL(route.request().url()).pathname
+      if(path==='/main.js')return route.fulfill({contentType:'text/javascript',body:''})
+      const [source,contentType]=files.get(path)
+      await route.fulfill({body:await readFile(new URL(source,import.meta.url)),contentType})
+    })
+    await page.goto('http://localhost/')
+    const issues=await page.evaluate(async mobile=>{
+      const {renderAura,renderHint}=await import('/scoreboard.js')
+      const {people}=await import('/stories.js')
+      const el=id=>document.getElementById(id)
+      const issues=[]
+      function check(...ids){
+        const rects=[]
+        for(const id of ids){
+          const r=el(id).getBoundingClientRect()
+          if(!r.width||!r.height||r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)issues.push(id+' out of bounds')
+          for(const [other,b] of rects){
+            if(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)issues.push(other+' overlaps '+id)
+          }
+          rects.push([id,r])
+        }
+      }
+      await document.fonts.load('20px Jua','성탄 전야')
+      el('prologue').hidden=false
+      el('prologue').dataset.phase='explore'
+      el('walking').textContent='위로 드래그해서 눈사람 꾸미기'
+      el('prologue').append(el('stick'))
+      check('caption','choice',...(mobile?['stick']:[]))
+      el('prologue').hidden=true
+      el('touch').prepend(el('stick'))
+      el('hud').hidden=el('episode').hidden=false
+      el('wallet').textContent='₩12,000'
+      el('remaining').textContent='45초'
+      el('person').textContent=people.singer.who
+      el('eventName').textContent=people.singer.title
+      el('request').textContent='“'+people.singer.intro+'”'
+      renderHint('',true,'눈덩이 내려놓기',true)
+      for(const score of [-12,29.99,30,999,12345]){
+        renderAura({score,hype:1,watchers:17,multiplier:15,perSecond:30},{},59)
+        check('aura','countdown','clock','pauseButton')
+        if(score===29.99&&el('auraValue').textContent!=='29')issues.push('unsafe score rounding')
+      }
+      check('audience','auraChange','episode','hint','acts',...(mobile?['stick','touch']:[]))
+      el('hud').hidden=true
+      el('menu').hidden=false
+      el('menu').dataset.mode='end'
+      el('again').hidden=false
+      el('startLabel').textContent='계속 놀기'
+      el('title').textContent='크리스마스의 부자'
+      check('title','start','again')
+      return issues
+    },hasTouch)
+    await page.close()
+    assert.deepEqual(issues,[],width+'×'+height+' '+issues.join(', '))
+    console.log(width+'×'+height,'OK')
+  }
+}finally{await browser.close()}
```

</details>
