import {newRun,DT,charging,launch,fall,RADIUS} from './climb.js'

export const stairs=Array.from({length:5},(_,i)=>({
  x:i?12+i*142:0,y:420-40*i
}))
export const riseTime=1.65
export const lines=[
  ['HACE MUCHO QUE NADIE SALE','DE ESA MAZMORRA.'],
  ['SI QUIERES SER EL REY,','TIENES QUE LLEGAR A LA CIMA.']
]
export function dungeon(){
  const p=newRun()
  Object.assign(p,{x:83,y:stairs[0].y,on:stairs[0]})
  return {p,ground:p.y,index:0,phase:'rise',age:0,page:0}
}
function scene(state,phase){
  state.phase=phase
  state.age=0
}
export function advance(state){
  if(state.phase!=='talk')return
  if(state.page+1<lines.length)state.page++
  else scene(state,'leave')
}

// A missed jump hits the riser and lands back on the same step. All four
// climbs are taller than a tap and too far apart to skip with a full jump.
export function progress(state,dir,hold,emit){
  state.age+=DT
  const {p,phase,age,index}=state
  p.impact=Math.max(0,p.impact-DT)
  // Ease the framing independently of the jump arc and failed attempts.
  const ahead=stairs[index+1]
  const focus=ahead&&!p.on&&p.x>=ahead.x&&p.y<=ahead.y?ahead:stairs[index]
  state.ground+=(focus.y-state.ground)*DT*9
  if(phase==='rise'){
    if(age>=riseTime)scene(state,'climb')
    return
  }
  if(phase==='meet'||phase==='leave'){
    const stop=phase==='meet'?706:946
    p.face=1
    p.walk=p.x<stop?p.walk+DT:0
    p.x=Math.min(stop,p.x+DT*(phase==='meet'?72:94))
    if(p.x===stop&&(phase==='leave'||age>=.64)){
      p.walk=0
      scene(state,phase==='meet'?'talk':'vista')
    }
    return
  }
  if(phase!=='climb')return
  if(!hold)p.locked=false
  const floor=stairs[index],next=stairs[index+1]
  const left=floor.x+RADIUS,right=next.x-RADIUS
  if(p.on){
    if(charging(p,dir,hold))return
    if(!p.charging){
      const x=Math.min(right,Math.max(left,p.x+dir*94*DT))
      p.walk=x===p.x?0:p.walk+DT
      p.x=x
      return
    }
    launch(p,dir,emit)
  }
  p.air+=DT
  p.x=Math.min(next.x+116,Math.max(left,p.x+p.vx*DT))
  const prev=p.y
  fall(p)
  // Keep the horizontal impulse while sliding up against the riser.
  if(prev>next.y&&p.x>right)p.x=right
  if(p.vy<0)return
  const reached=p.x>=next.x&&prev<=next.y
  const target=reached?next:floor
  if(p.y<target.y)return
  p.on=target
  p.y=target.y
  p.walk=p.vx=p.vy=0
  p.impact=.14
  if(reached){
    state.index++
    p.x=Math.max(p.x,next.x+RADIUS)
    if(state.index===4)scene(state,'meet')
  }else p.x=Math.min(right,p.x)
  emit(reached?'higher':'land')
}
