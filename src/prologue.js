import {newRun,DT,charging,launch,fall,RADIUS,wallSpeed} from './climb.js'

export const oakX=1076,meetingX=oakX-90,vistaX=oakX+150
// The title looks out from the bridge west of the first flag. The approach
// is cinematic: the climb clock and the hero's actual spawn stay untouched.
export const bridgeWidth=528,approachTime=3.35
export function approach(p,age){
  const turnTime=.62
  const turn=Math.min(1,age/turnTime)
  const u=Math.min(1,Math.max(0,(age-turnTime)/(approachTime-turnTime)))
  // Ramp up to a steady run, slowing down over the last few stones.
  const ramp=.13
  const ease=t=>t*t/(2*ramp)
  const travel=(u<ramp?ease(u):u>1-ramp?1-ramp-ease(1-u):u-ramp/2)/(1-ramp)
  const center=240,from=center-bridgeWidth
  const x=Math.round(from+(p.x-from)*travel)
  const focus=Math.round(center+(p.x-center)*u*u*(3-2*u))
  const walk=u>0&&u<1?(x-from)/94:0
  return {pan:focus-x,actor:{...p,x,walk},turn}
}
export const stairs=[
  {x:0,y:420,end:152},
  {x:152,y:390,end:308,type:'wood'},
  {x:308,y:327,end:376},
  {x:376,y:279,end:496},
  {x:532,y:260,end:vistaX+320,type:'road'}
]
export const riseTime=1.65
export const vow=['QUE EL PRIMER CANTO DE TU REINO','SEA EL DE LAS CADENAS AL CAER.']
const prayer=['«MAÑANA».']
export const lines=[
  ['AH... OTRO CABALLERO','SEDIENTO DE GLORIA.'],
  ['POR AQUÍ HAN PASADO CIENTOS.','TAN POCOS ALCANZARON LA CIMA','QUE AÚN RECUERDO SUS NOMBRES.'],
  ['DE AQUELLOS QUE SE RINDIERON,','ESCUCHÉ SIEMPRE','LA MISMA PLEGARIA...'],
  prayer,
  ['LA PRIMERA VEZ QUE YO MISMO','LA RECÉ... ESTE ROBLE APENAS','ME ROZABA LAS RODILLAS.'],
  ['MARCHA, PUES, CABALLERO.','QUE EL PESO DE TUS CAÍDAS','NO DOBLE TU VOLUNTAD.'],
  ['Y SI ALGÚN DÍA EL ORO DE LA CORONA','CIÑE TUS SIENES...'],
  vow
]
const speech=lines.map(rows=>{
  let text=''
  const breaks=[]
  for(const row of rows){
    if(text)breaks.push(text.length)
    text+=row
  }
  return {text,breaks,slow:rows===prayer}
})
export function dungeon(){
  const p=newRun()
  Object.assign(p,{x:83,y:stairs[0].y,on:stairs[0]})
  return {p,ground:p.y,index:0,phase:'rise',age:0,standing:0,hit:false,gate:0,open:0,
    page:0,shown:0,letterWait:0,voice:0}
}
function scene(state,phase){
  state.phase=phase
  state.age=0
}
export function pageComplete(state){
  return state.shown===speech[state.page].text.length&&state.letterWait<=0
}
// Run on the same clock as the scene. Nothing is queued past a pause or skip.
function speak(state,emit){
  state.voice=Math.max(0,state.voice-DT)
  if(pageComplete(state))return
  const {text,breaks,slow}=speech[state.page]
  state.letterWait-=DT
  if(state.letterWait>0||state.shown===text.length)return
  const i=state.shown++,ch=text[i]
  if(ch==='.')state.letterWait+=text[i+1]==='.' ? .11 : .28
  else if(ch==='«'||ch==='»')state.letterWait+=.08
  else if(ch===',')state.letterWait+=.15
  else if(ch===' ')state.letterWait+=.026
  else{
    state.letterWait+=slow ? .145 : .04
    // One short syllable spans several letters. Punctuation stays silent.
    if(!state.voice){
      state.voice=.075
      emit('speech',i)
    }
  }
  if(breaks.includes(state.shown))state.letterWait+=.08
  if(state.shown===text.length)state.letterWait=slow ? .62 : 0
}
export function advance(state){
  if(state.phase!=='talk')return
  const done=pageComplete(state)
  state.voice=0
  state.letterWait=0
  if(!done){
    state.shown=speech[state.page].text.length
  }else if(state.page+1<lines.length){
    state.page++
    state.shown=0
  }else scene(state,'sit')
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

// The portcullis closes behind the second landing. Striking its iron face
// releases the opposite grate for the rest of the jump.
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
    }
  }
  if(index===2&&!state.hit)p.x=Math.min(right,p.x)
  else if(prev>next.y)p.x=Math.min(next.x-RADIUS,p.x)
  else p.x=Math.min(next.end-RADIUS,p.x)
  if(p.vy<0)return
  if(prev<=next.y&&p.y>=next.y&&p.x>=next.x){
    land(state,true,emit)
  }else if(p.y>=floor.y){
    if(index===3&&p.x>floor.end){
      // A missed canal jump returns the player to the bank.
      if(p.y<floor.y+49)return
      p.x=floor.end-35
      emit('splash')
    }
    land(state,false,emit)
  }
}

export function progress(state,dir,hold,emit){
  state.age+=DT
  const {p,phase,age,index}=state
  p.impact=Math.max(0,p.impact-DT)
  p.recoil=Math.max(0,p.recoil-DT)
  const ahead=stairs[index+1]
  const focus=ahead&&!p.on&&p.x>=ahead.x&&p.y<=ahead.y?ahead:stairs[index]
  state.ground+=(focus.y-state.ground)*DT*9
  state.open=Math.min(1,Math.max(0,state.open+(state.hit||index>2?1:-1)*DT*9))
  if(index>=2)state.gate=Math.min(1,state.gate+DT*4)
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
  if(phase==='talk')speak(state,emit)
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
