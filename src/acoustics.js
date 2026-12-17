import {chamberAt} from './architecture.js'
import {windAt} from './climb.js'

// Animation and audio sample the same phase, including after a pause.
export const hammerRate=.51
export const organRate=1.62
const melody=[0,4,7,9,7,4,2,-3,0,2,4,7,4,2,-1,-5]
export const organKey=t=>melody[Math.floor(t*organRate)%melody.length]

export function surroundings(p,story){
  const {x,y}=p
  if(p.inside){
    const kind=['','cistern','kitchen','stars'][p.inside]
    return {kind,wind:0,water:kind==='cistern'?1:0,fire:kind==='kitchen' ? .6 : 0,birds:false}
  }
  if(story&&x<661){
    const water=Math.max(0,1-Math.abs(x-514)/227)
    return {kind:'dungeon',wind:0,water,fire:0,birds:false}
  }
  const room=!story&&chamberAt(x,y-14)
  const kind=room?.kind||'outside'
  const exposed=kind==='outside'||kind==='loggia'||kind==='garden'
  const wind=(exposed?1:0)+(story?0:windAt(y)*1.5)
  const fire=room&&room.fire!==null?Math.max(.15,1-Math.hypot(x-room.fire,y-room.floor+30)/370):0
  return {kind,wind,water:kind==='cistern'?1:0,fire,birds:exposed}
}

// Two boot contacts in the eight-frame run cycle. A moving floor or
// pushing against a wall on its own must not generate a step.
export function footfall(p,walk,x){
  if(!p.on||p.charging||p.down||p.respawning||p.flying||p.x===x||p.walk<=walk)return false
  return Math.floor((p.walk*22+3)/4)>Math.floor((walk*22+3)/4)
}
