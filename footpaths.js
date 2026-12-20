import {alley,plazaEdge,keepOnStreet} from './layout.js'

// Static half-metre walking grid. Only plan a route when an NPC gets a destination.
export function footpaths(obstacles) {
  const width=(plazaEdge+alley.edge)*2+1,height=plazaEdge*4+1
  const points=Array.from({length:width*height},(_,i)=>{
    const x=i%width/2-plazaEdge, z=Math.floor(i/width)/2-plazaEdge
    const cell={x,z,i}
    keepOnStreet(cell)
    if(cell.x!==x||cell.z!==z)return null
    if(obstacles.some(o=>(o.x-x)**2+(o.z-z)**2<(o.r+.46)**2))return null
    return cell
  })
  function nearest(p) {
    let best=Infinity,index=-1
    for(const cell of points)if(cell){
      const score=(cell.x-p.x)**2+(cell.z-p.z)**2
      if(score<best){best=score;index=cell.i}
    }
    return index
  }
  function route(from,to) {
    const first=nearest(from),last=nearest(to)
    if(first<0||last<0)return []
    const prev=new Int32Array(points.length).fill(-1)
    const queue=[first]
    prev[first]=first
    for(let i=0;i<queue.length&&prev[last]===-1;i++){
      const v=queue[i]
      for(const k of [1,-1,width,-width,width+1,width-1,-width+1,-width-1]){
        const u=v+k
        if(!points[u]||prev[u]!==-1||Math.abs(points[u].x-points[v].x)>.51)continue
        prev[u]=v
        queue.push(u)
      }
    }
    const path=[]
    if(prev[last]>=0)for(let v=last;v!==first;v=prev[v])path.push(points[v])
    return path
  }
  return function waypoint(from,to){
    if(!to.path)to.path=route(from,to)
    const path=to.path
    let p=path.at(-1)
    while(p&&Math.hypot(p.x-from.x,p.z-from.z)<.26){
      path.pop()
      p=path.at(-1)
    }
    return p||to
  }
}
