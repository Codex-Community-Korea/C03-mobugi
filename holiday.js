// Pairs of friends and a small choir leave clear paths to all four quest characters.
export function festivalGuests(crowd,resident){
  const groups=[
    [[-2.2,8.6,'산타 도우미'],[-1.1,8.2,'연인','snow']],
    [[6.8,9.6,'연인','berry'],[7.9,9.8,'산타 도우미']],
    [[-9,4.8,'성가대','pine'],[-8,5.4,'성가대'],[-7,5,'성가대','holly']],
    [[-8.4,-7.4,'산타 도우미'],[-7,-7.3,'회사원','lavender']],
    [[4,-8,'연인','frost'],[3,-7.3,'연인']],
    [[10,-3,'성가대','coral'],[11,-3.5,'산타 도우미']],
    [[-12.3,12.4,'회사원','oat'],[-11.4,11.8,'산타 도우미']],
    [[11.5,5.4,'연인'],[10.4,6,'연인','cherry']]
  ]
  for(const group of groups){
    const friends=group.map(([x,z,type,style])=>{
      const n=resident(type,crowd.length,x,z,style)
      crowd.push(n)
      return n
    })
    friends.forEach((n,i)=>{
      n.friend=friends[(i+1)%friends.length]
      n.angle=n.root.rotation.y=Math.atan2(n.friend.p.x-n.p.x,n.friend.p.z-n.p.z)
    })
  }
}

// Raise a mitten on the beat and sway towards a friend or the stage.
export function wave(n,t){
  const a=.5+.5*Math.sin(t*3.6+n.i)
  if(n.joints){
    n.joints.Spine.rotation.z+=.07*(a-.5)
    n.joints.RightArm.rotation.z-=.37+.17*a
    n.joints.RightForeArm.rotation.y+=.72+.31*a
  }else{
    n.arms[1].rotation.x=-.65-a*.7
    n.body.position.y=.034*a
  }
}

export function market({city,part,group,sign,block,bulb}){
  const gold=0xffcd68,ivory=0xfff1c7,red=0xbd243b,green=0x0f604c
  for(const s of [-1,1]){
    const x=s*8,z=-1.6
    const stall=group(city)
    stall.position.set(x,0,z)
    const B=(...args)=>part(stall,...args)
    for(const side of [-1,1]){
      B(side*1.5,1.26,0,.13,2.52,.13,0x71321c)
      block(x+side,z,.99,undefined,3.5)
    }
    block(x,z,.99,undefined,3.5)
    B(0,.51,0,3.3,1,1.4,green)
    B(0,1.04,0,3.55,.12,1.6,ivory)
    B(0,1.63,-.62,3.2,1.15,.1,0x5f2330)
    for(let k=-5;k<=5;k++){
      const color=k%2?red:ivory
      B(k*.34,2.64,0,.342,.11,2.1,color).rotation.x=.26
      B(k*.34,2.28,1,.342,.23,.09,color)
      bulb(x+k*.34,2.13,z+1,gold,.048)
      if(k%2)B(k*.24,1.21,.39,.16,.22,.16,red)
    }
    B(0,1.69,-.48,2.75,.63,.08,green)
    sign(stall,s===1?'HOT COCOA':'겨울 군밤',0,1.66,-.41,2.6)
    for(let i=0;i<7;i++){
      const a=(i-3)*.242,px=s*(3.05+Math.cos(a)*.6),pz=Math.sin(a)*2.9
      const w=.34+.13*(i%3),h=.33+.23*((i*5)%3)
      const gift=group(city)
      gift.position.set(px,h*.5,pz)
      gift.rotation.y=i*1.66
      part(gift,0,0,0,w,h,w,[red,green,0x6c357a][i%3])
      part(gift,0,0,0,.08,h+.024,w+.015,gold)
      part(gift,0,0,0,w+.013,h+.012,.08,gold)
      for(const d of [-1,1])part(gift,.083*d,h/2+.064,0,.16,.087,.11,gold).rotation.z=d*.55
    }
  }
}
