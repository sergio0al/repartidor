import {DT,newRun,step,rescueTypes,COURSE_VERSION} from './climb.js'

// Record changes of input on the fixed physics clock, not video frames.
// Version the key when the course or jump physics change.
const key='cima-ghost-v'+COURSE_VERSION
const HOLD=4,WAKE=8,RELEASED=16

export function newTrack(){
  return {ticks:0,changes:[],falls:[]}
}
export function recordInput(track,p,dir,hold){
  // Pausing, losing focus and respawning can cancel a charge between ticks.
  const released=!p.locked&&!p.charging&&!p.aimTime&&!p.charge
  const code=(dir+1)|(hold?HOLD:0)|(p.wake?WAKE:0)|(released?RELEASED:0)
  if(track.changes.at(-1)!==code)track.changes.push(track.ticks,code)
  track.ticks++
}
export function newGhost(track){
  return {track,p:newRun(),tick:0,index:0}
}
export function advanceGhost(ghost){
  const {p,track}=ghost
  if(ghost.tick>=track.ticks||p.won)return
  if(track.changes[ghost.index+2]===ghost.tick)ghost.index+=2
  const code=track.changes[ghost.index+1]
  if(code&RELEASED){
    p.charge=p.aimTime=0
    p.locked=p.charging=false
  }
  p.wake=!!(code&WAKE)
  // The shadow has its own cracked slabs, moving platforms and rescue order.
  // Never send its events to the player's sound, camera or score.
  step(p,(code&3)-1,!!(code&HOLD),undefined,0,track.falls[p.deaths])
  ghost.tick++
}
export function loadBest(){
  try{
    const track=JSON.parse(localStorage.getItem(key))
    if(!track)return null
    const {ticks,changes,falls}=track
    if(!Number.isSafeInteger(ticks)||ticks<=0||!Array.isArray(changes)||
      changes.length%2||changes[0]!==0||!Array.isArray(falls)||
      !falls.every(type=>rescueTypes.includes(type)))return null
    for(let i=0;i<changes.length;i+=2){
      const at=changes[i],code=changes[i+1]
      if(!Number.isInteger(at)||at>=ticks||(i&&at<=changes[i-2])||
        !Number.isInteger(code)||code<0||code>31||(code&3)===3)return null
    }
    return track
  }catch{return null}
}
export function finishRun(p,track,best){
  if(!p.won||p.assisted||!track.ticks||track.ticks!==Math.round(p.elapsed/DT))return best
  const saved=loadBest()
  if(saved&&(!best||saved.ticks<best.ticks))best=saved
  if(best&&best.ticks<=track.ticks)return best
  try{localStorage.setItem(key,JSON.stringify(track))}
  catch{track.sessionOnly=true}
  return track
}
export function clockText(seconds){
  const n=Math.round(seconds*100)
  const two=value=>String(value).padStart(2,'0')
  return Math.floor(n/6000)+':'+two(Math.floor(n/100)%60)+'.'+two(n%100)
}
