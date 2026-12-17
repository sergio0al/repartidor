import {newRun,DT,charging,launch,fall,RADIUS,wallSpeed} from './climb.js'

export const oakX=1076,meetingX=oakX-90,vistaX=oakX+150
export const stairs=[
  {x:0,y:452,end:145},
  {x:196,y:415,end:261},
  {x:322,y:360,end:382},
  {x:390,y:307,end:460},
  {x:532,y:260,end:vistaX+320}
]
export const riseTime=1.65
export const lines=[
  ['HACÍA AÑOS QUE NO OÍA', 'LA CAMPANA DEL PASO.'],
  ['DE NIÑO CRUZABA ESE PUENTE', 'PARA TRAER PAN A MI MADRE.'],
  ['CUANDO ME HICIERON REY,', 'MANDÉ CERRAR EL PASO.'],
  ['DEJÉ LA CORONA EN LA CIMA.', 'LA LLAVE SIGUE EN ELLA.'],
  ['SI LLEGAS A SER REY...', 'ACUÉRDATE DE LOS DE ABAJO.']
]
export function newPrologue(){
  const p=newRun()
  Object.assign(p,{x:83,y:stairs[0].y,on:stairs[0]})
  return {p,ground:p.y,index:0,phase:'rise',age:0,page:0,standing:0,hit:false,tower:0,open:0}
}
function scene(state,phase){
  state.phase=phase
  state.age=0
}
export function advance(state){
  if(state.phase!=='talk')return
  if(state.page+1<lines.length)state.page++
  else scene(state,'sit')
}

function land(state,reached,emit){
  const {p}=state
  if(reached)state.index++
  else state.hit=false
  const step=stairs[state.index]
  p.on=step
  p.y=step.y
  p.x=Math.min(step.end-RADIUS,Math.max(p.x,step.x+RADIUS))
  p.walk=p.vx=p.vy=0
  p.impact=.14
  if(state.index===4)scene(state,'meet')
  emit(reached?'higher':'land')
}

// The bell tower rises after the second landing. A rebound lowers the bridge.
function climb(state,dir,hold,emit){
  const {p,index}=state
  const floor=stairs[index],next=stairs[index+1]
  const left=floor.x+RADIUS,right=floor.end-RADIUS
  if(!hold)p.locked=false
  if(p.on){
    if(charging(p,dir,hold))return
    if(!p.charging){
      const x=Math.min(right,Math.max(left,p.x+dir*94*DT))
      p.walk=x===p.x?0:p.walk+DT
      p.x=x
      return
    }
    state.hit=false
    state.takeoff=p.x
    launch(p,dir,emit)
  }
  p.air+=DT
  const prev=p.y
  p.x+=p.vx*DT
  fall(p)
  if(p.x<=left){
    p.x=left
    if(index===2&&p.vx<0){
      p.vx=wallSpeed(p.vx,1)
      p.face=1
      p.recoil=.105
      state.hit=true
      emit('ricochet')
      emit('bell')
    }
  }
  const ready=index!==2||state.hit
  if(ready)p.x=Math.min(prev>next.y?next.x-RADIUS:next.end-RADIUS,p.x)
  else p.x=Math.min(stairs[4].x-RADIUS,p.x)
  if(p.vy<0)return
  if(ready&&prev<=next.y&&p.y>=next.y&&p.x>=next.x){
    land(state,true,emit)
  }else if(p.y>=floor.y){
    if(p.x>floor.end){
      // Retry from the exact launching point on a missed jump over the valley.
      if(p.y<floor.y+49)return
      p.x=state.takeoff
      emit('respawn')
    }
    land(state,false,emit)
  }
}

export function progress(state,dir,hold,emit){
  state.age+=DT
  const {p,phase,age,index}=state
  p.impact=Math.max(0,p.impact-DT)
  p.recoil=Math.max(0,p.recoil-DT)
  const ahead=index===2&&!state.hit?null:stairs[index+1]
  const focus=ahead&&!p.on&&p.x>=ahead.x&&p.y<=ahead.y?ahead:stairs[index]
  state.ground+=(focus.y-state.ground)*DT*9
  state.open=Math.min(1,Math.max(0,state.open+(state.hit||index>2?1:-1)*DT*4))
  if(index>=2)state.tower=Math.min(1,state.tower+DT*3)
  if(phase==='rise'){
    // Take two steps as the camera pulls back, then hand over control.
    if(age>=riseTime*.8){
      p.walk+=DT
      p.x+=72*DT
    }
    if(age>=riseTime){
      p.walk=0
      scene(state,'climb')
    }
    return
  }
  if(phase==='meet'||phase==='leave'){
    const target=phase==='meet'?meetingX:vistaX
    p.face=1
    p.x=Math.min(target,p.x+94*DT)
    p.walk=p.x<target?p.walk+DT:0
    if(phase==='leave'){
      if(p.x===vistaX)scene(state,'vista')
      return
    }
    // He notices the knight, plants his staff, then rises before speaking.
    if(p.x>=meetingX-72)state.standing=Math.min(1,state.standing+DT/.98)
    if(p.x===meetingX&&state.standing===1)scene(state,'talk')
    return
  }
  if(phase==='sit'){
    state.standing=Math.max(0,1-age/1.05)
    if(!state.standing)scene(state,'leave')
    return
  }
  if(phase==='climb')climb(state,dir,hold,emit)
}

// Sample a full charge with the same collision rules as the actual jump.
export function guide(state){
  const dir=state.index===2?-1:1
  const p={...state.p,locked:false,charging:true,charge:1}
  const trial={...state,p}
  const points=[]
  for(let i=0;i<120;i++){
    climb(trial,dir,false,()=>{})
    if(i%6===4)points.push([p.x,p.y-13])
    if(p.on)break
  }
  return {points,x:p.x,y:p.y,success:trial.index>state.index}
}
