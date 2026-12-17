import {menuScore,descent,crypt,farewell,dawn,ascent,coronationBeat,coronationScore} from './score.js'

// Harmonic amplitudes for the bowed, plucked and wind voices.
const timbres={
  harp:[1,.49,.28,.13,.06,.085,.025,.018,.01],
  strings:[1,.53,.42,.29,.19,.16,.13,.11,.08,.08,.05,.03,.021],
  viola:[1,.64,.48,.18,.27,.15,.11,.07,.08,.06,.05,.027,.02,.018,.014],
  flute:[1,.21,.112,.031,.019,.008]
}
const pan={harp:-.34,viola:.24,strings:-.08,flute:.14,glass:.32}

// A stereo impulse leaves space for each attack before the diffuse tail.
function hall(ctx,out){
  const reverb=ctx.createConvolver(),wet=ctx.createGain(),filter=ctx.createBiquadFilter()
  const ir=ctx.createBuffer(2,Math.round(ctx.sampleRate*2.85),ctx.sampleRate)
  for(let side=0;side<2;side++){
    const data=ir.getChannelData(side)
    for(let i=0;i<data.length;i++){
      const t=i/ctx.sampleRate-.027
      if(t>0)data[i]=(Math.random()*2-1)*Math.exp(-2.44*t)*Math.min(1,t*45)
    }
  }
  reverb.buffer=ir
  filter.frequency.value=4200
  wet.gain.value=.45
  filter.connect(reverb).connect(wet).connect(out)
  return filter
}

export function orchestra(ctx,output){
  const volume=ctx.createGain(),space=hall(ctx,volume)
  volume.connect(output)
  const waves={}
  for(const [name,partials] of Object.entries(timbres)){
    const harmonics=new Float32Array([0,...partials])
    waves[name]=ctx.createPeriodicWave(new Float32Array(harmonics.length),harmonics)
  }
  // Fade each scene independently while its notes ring in the same hall.
  function group(){
    const bus=ctx.createGain(),seats={}
    bus.connect(volume)
    bus.connect(space)
    for(const [name,position] of Object.entries(pan)){
      const seat=ctx.createStereoPanner()
      seat.pan.value=position
      seat.connect(bus)
      seats[name]=seat
    }
    return {gain:bus.gain,seats}
  }
  const balcony=group(),climb=group(),ending=group()
  let active
  function play({voice,key,level,length},at){
    const frequency=440*2**((key-69)/12)
    function part(ratio,strength,attack,hold,release,cents=0){
      const osc=ctx.createOscillator(),gain=ctx.createGain()
      if(waves[voice])osc.setPeriodicWave(waves[voice])
      osc.frequency.value=frequency*ratio
      const end=at+attack+hold
      const peak=level*strength
      gain.gain.setValueAtTime(0,at)
      gain.gain.linearRampToValueAtTime(peak,at+attack)
      if(hold){
        gain.gain.linearRampToValueAtTime(peak*.76,end)
        const depth=voice==='flute'?9:voice==='viola'?7:3
        osc.detune.setValueAtTime(cents-5,at)
        osc.detune.linearRampToValueAtTime(cents,at+attack)
        for(let i=1;at+attack+.055*i<end;i++){
          osc.detune.linearRampToValueAtTime(cents+depth*Math.sin(i*1.72+key),at+attack+.055*i)
        }
      }
      gain.gain.exponentialRampToValueAtTime(.00001,end+release)
      osc.connect(gain).connect(active.seats[voice])
      osc.start(at)
      osc.stop(end+release)
    }
    if(voice==='glass'){
      part(1,1,.007,0,length)
      part(2.003,.39,.005,0,length*.68)
      part(2.71,.105,.004,0,length*.3)
      part(4.09,.068,.005,0,length*.21)
    }else if(voice==='harp'){
      part(1,1,.009,0,length)
      part(2.002,.25,.004,0,.37)
    }else if(voice==='strings'){
      const rise=Math.min(.74,length*.31)
      part(1,.72,rise,length-rise,1.52,-5)
      part(1,.59,rise+.047,length-rise,1.74,5)
    }else{
      const rise=Math.min(voice==='flute' ? .106 : .21,length*.4)
      part(1,1,rise,length-rise,voice==='flute' ? .57 : .88)
    }
  }
  let level
  const conduct=sequencer((note,delay)=>{
    if(level)play(note,ctx.currentTime+delay)
  })
  return (game,time,room,previewTime=0)=>{
    const score=musicFor(game)
    const next=score===menuScore?balcony:score===coronationScore?ending:climb
    if(active!==next){
      const leavingMenu=active===balcony
      const now=ctx.currentTime
      if(active)active.gain.setTargetAtTime(0,now,leavingMenu ? .56 : .22)
      active=next
      if(leavingMenu||active===balcony){
        active.gain.setValueAtTime(0,now)
        active.gain.setTargetAtTime(1,now,leavingMenu ? .44 : .22)
      }else active.gain.setValueAtTime(1,now)
    }
    const reading=game.reading||game.story?.phase==='talk'
    const mix=!score||room==='shrine'?0:reading ? .24 : 1
    if(level!==mix){
      volume.gain.setTargetAtTime(mix,ctx.currentTime,.25)
      level=mix
    }
    const bridge=game.mode==='vista'||game.mode==='title'
    const elapsed=bridge?game.titleAge:active===ending?time-game.arrival:null
    conduct(score,time+previewTime,elapsed)
  }
}

export function musicFor({mode,story,settings}){
  if(mode==='pause'&&settings)mode='play'
  if(mode==='home')return menuScore
  if(mode==='celebrate'||mode==='win')return coronationScore
  if(story)return story.phase==='sit'||story.phase==='leave'?farewell:crypt
  return ['vista','title','intro','play'].includes(mode)?ascent:null
}

// Keep one continuous clock from the first view of the bridge through
// the climb. Starting the game midway through a phrase never cuts it off.
export function sequencer(schedule){
  let section,origin,barStart,index,leadIn,prelude
  return (score,time,elapsed)=>{
    // A second visit to the summit may start while the results are up.
    const replay=score===coronationScore&&time-elapsed>origin+.001
    if(section!==score||replay){
      const bridge=score===ascent&&elapsed!=null
      const entering=score===crypt&&(section===menuScore||!section)
      prelude=bridge?dawn.events:entering?descent:[]
      section=score
      origin=time-(elapsed??0)
      leadIn=0
      barStart=bridge?coronationBeat:0
      index=0
    }
    if(!score)return
    // Queue only the next few frames. Use game time to resume after a pause
    // and audio time for sample-accurate spacing between notes.
    const age=time-origin
    const queue=(event,due)=>{
      if(due>=age-.09)schedule(event,Math.max(0,due-age))
    }
    while(leadIn<prelude.length&&prelude[leadIn].at<=age+.11){
      const event=prelude[leadIn++]
      queue(event,event.at)
    }
    while(index<score.events.length&&barStart+score.events[index].at<=age+.11){
      const event=score.events[index++]
      queue(event,barStart+event.at)
      if(index===score.events.length&&score.duration){
        index=0
        barStart+=score.duration
      }
    }
  }
}
