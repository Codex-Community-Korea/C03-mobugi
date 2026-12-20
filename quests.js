import {chapters,deliveries} from './stories.js'
import {maxAura} from './rules.js'

// Only the current chapter accepts input. Awards are issued once, on its last step.
export function createQuests(aura){
  let index=0,progress=0
  const steps=[
    ['help'],['ask','shutter'],['light'],['challenge','win'],
    deliveries.map(d=>'give:'+d.actor),['sorry','invite']
  ]
  return {
    get current(){return chapters[index]},
    get index(){return index},
    get progress(){return progress},
    get action(){return steps[index]?.[progress]},
    interact(action){
      if(!this.current||action!==this.action)return
      if(++progress<steps[index].length)return 'step'
      const q=this.current
      aura.reward(q.id==='gifts'?maxAura-aura.score:q.reward)
      index++
      progress=0
      return 'complete'
    },
    cancelPhoto(){if(this.action==='shutter')progress=0},
    reset(){
      index=progress=0
      aura.reset()
    }
  }
}
