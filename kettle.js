import {T,group,part,shadow,sign,obstacles} from './world.js'

// A red kettle on a tripod. Its position stays fixed even when the volunteer moves.
export function charityKettle(post,sound){
  const stand=group(),gold=0xffc04b,red=0xe61c32,iron=0x232c45
  stand.name='구세군 자선냄비'
  stand.position.set(post.x+.94,0,post.z+.06)
  stand.rotation.y=-.28
  obstacles.push({x:stand.position.x,z:stand.position.z,r:.48,height:2.38})
  shadow(stand,0,0,.65)
  const ball=new T.SphereGeometry(1,20,12)
  const ring=new T.TorusGeometry(1,.058,8,36)
  for(const x of [-1,1]){
    part(stand,x*.32,1.03,0,.046,2.15,.046,iron).rotation.z=x*.30
    part(stand,x*.63,.044,0,.16,.088,.16,iron)
    part(stand,x*.19,1.27,0,.015,.86,.015,gold).rotation.z=x*.42
  }
  part(stand,0,1.02,-.31,.046,2.14,.046,iron).rotation.x=.30
  const pot=new T.LatheGeometry([[0,.46],[.22,.46],[.35,.55],[.42,.71],[.4,.87],[.35,.94],[0,.94]]
    .map(([x,y])=>new T.Vector2(x,y)),36)
  part(stand,0,0,0,1,1,1,red,pot)
  part(stand,0,.94,0,.36,.36,.36,gold,ring,true).rotation.x=Math.PI/2
  part(stand,0,.95,0,.36,.018,.058,iron)
  part(stand,0,.72,0,.42,.42,.42,0xffedcd,ring,true).rotation.x=Math.PI/2
  part(stand,0,2.06,0,1.69,.52,.084,gold)
  part(stand,0,2.06,0,1.64,.47,.103,0xab1026)
  sign(stand,'구세군',0,2.06,.054,2.12,'#fff9db')
  for(const x of [-.68,.68])part(stand,x,2.06,.062,.046,.046,.046,gold,ball,true)
  const bell=group(stand)
  bell.position.set(0,1.8,.11)
  part(bell,0,-.095,0,.043,.19,.043,iron)
  part(bell,0,-.25,0,1,1,1,gold,new T.CylinderGeometry(.067,.15,.2,24),true)
  part(bell,0,-.355,0,.16,.16,.16,0xfff1c4,ring,true).rotation.x=Math.PI/2
  part(bell,0,-.39,0,.044,.052,.044,gold,ball)
  let last=-1
  return (time,distance)=>{
    const beat=Math.floor(time/2.8),phase=time%2.8
    bell.rotation.z=Math.sin(phase*14)*Math.exp(-phase*2.25)*.91
    if(last===beat||distance>15)return
    last=beat
    const gain=.088/(1+distance*.15)
    sound(1046,.91,gain)
    sound(2217,.45,gain*.38)
  }
}
