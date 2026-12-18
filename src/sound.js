import {createWorldSound} from './worldSound.js'
import {orchestra} from './music.js'
import {clampLevel,createChannels,readLevels} from './volume.js'
import {DT} from './climb.js'

let context, channel, buses, silent=false, environment, music, previewTime=0
export const levels=readLevels(id=>{
  try{return localStorage.getItem('cima-volume-'+id)}catch{return null}
})
export function setVolume(id,value){
  const level=clampLevel(value)
  levels[id]=level
  if(buses)buses[id].gain.setTargetAtTime(level/100,context.currentTime,.015)
  try{localStorage.setItem('cima-volume-'+id,String(level))}catch{}
}
export function unlock(){
  if(!window.AudioContext)return
  if(!context){
    context=new AudioContext()
    channel=context.createGain()
    channel.gain.value=silent?0:1
    channel.connect(context.destination)
    buses=createChannels(context,channel,levels)
  }
  if(context.state==='suspended')context.resume().catch(()=>{})
}
export function waitingForAudio(){
  return !silent&&context?.state==='suspended'
}
export function listen(game,time){
  if(!context||silent||context.state!=='running')return
  environment??=createWorldSound(context,buses)
  music??=orchestra(context,buses.music)
  // Only the music clock advances while auditioning the paused scene.
  if(game.mode==='pause')previewTime+=DT
  environment(game,time)
  music(game,time,previewTime)
}
function note(f,length,volume,delay=0,wave='sine',end=f,hold=0){
  const o=context.createOscillator(), v=context.createGain(), a=context.currentTime+delay
  o.type=wave
  o.frequency.setValueAtTime(f,a)
  o.frequency.exponentialRampToValueAtTime(end,a+length)
  v.gain.setValueAtTime(.0001,a)
  v.gain.exponentialRampToValueAtTime(volume,a+.015)
  if(hold)v.gain.setValueAtTime(volume,a+.015+hold)
  v.gain.exponentialRampToValueAtTime(.0001,a+length)
  o.connect(v).connect(buses.effects)
  o.start(a)
  o.stop(a+length)
}
export function audio(game){
  silent=game.muted||(game.mode==='pause'&&!game.settings)||game.mode==='exit'||game.consoleOpen||document.hidden
  if(!silent&&game.mode==='home'&&!context)unlock()
  if(!context)return
  channel.gain.setTargetAtTime(silent?0:1,context.currentTime,.015)
}
export function effect(id,index=0){
  if(!context)return
  if(id==='paper'){
    if(silent)return
    for(let i=0;i<5;i++)note(640+115*i,.052,.009,i*.024,'triangle',182)
  }
  if(id==='speech'||id==='lope'){
    if(silent||context.state!=='running')return
    // A soft low voice, with a short, brighter edge to each syllable.
    const f=[172,185,158,177,163,192,169][index%7]
    if(id==='lope'){
      note(f*.73,.074,.073,0,'triangle',f*.55,.017)
      note(f*1.49,.062,.015,0,'sawtooth',f*1.3,.014)
      return
    }
    note(f,.073,.064,0,'triangle',f*.78,.018)
    note(f*2,.052,.016,0,'square',f*1.6,.01)
    return
  }
  if(id==='crash'){
    note(130,.32,.23,0,'triangle',30)
    note(260,.16,.08,.02,'square',66)
    note(730,.25,.055,.08,'sine',175)
  }
  if(id==='rise'){
    note(180,.13,.06,0,'triangle',240)
    note(430,.17,.036,.14,'triangle',580)
  }
  if(id==='boost')note(340,.44,.085,.02,'triangle',1380)
  if(id==='passage'){
    note(185,.42,.09,0,'triangle',49)
    note(740,.45,.04,.05,'sine',370)
  }
  if(id==='enter')note(294,.75,.05,.06,'sine',147)
  if(id==='emerge')effect('secret')
  if(id==='secret')[784,1175,1568].forEach((f,i)=>note(f,.6,.055,i*.092))
  if(id==='jump'){
    note(118,.11,.14,0,'triangle',58)
    note(245,.18,.065,.016,'triangle',770)
  }
  if(id==='double'||id==='ricochet'||id==='ceiling'){
    note(213,.14,.12,0,'triangle',72)
    note(id==='double'?1120:id==='ricochet'?850:610,.20,.04,.01,'sine',440)
  }
  if(id==='bird'){
    note(1480,.21,.062,0,'triangle',440)
    note(165,.16,.09,.03,'triangle',62)
  }
  if(id==='splash')note(400,.25,.12,0,'sine',76)
  if(id==='break')note(85,.24,.055,0,'sawtooth',32)
  if(id==='swallow'){
    note(1670,.16,.038,0,'sine',2220)
    note(1840,.12,.026,.13,'sine',2350)
    note(2250,.2,.031,.24,'sine',1620)
  }
  if(id==='wing'){
    note(255,.09,.036,0,'triangle',82)
    note(212,.08,.026,.09,'triangle',91)
  }
  if(id==='burrow')note(86,.65,.16,0,'triangle',44)
  if(id==='climb')note(95,.26,.072,0,'triangle',182)
  if(id==='horse'){
    note(494,.2,.04,0,'sine',659)
    note(988,.28,.025,.08,'sine',880)
  }
  if(id==='hoof'){
    note(146,.12,.099,0,'triangle',54)
    note(435,.054,.044,0,'triangle',155)
  }
  if(id==='grip'){
    note(196,.085,.064,0,'triangle',68)
    note(1230,.065,.016,.018,'sine',860)
  }
  if(id==='dig'){
    note(103,.18,.12,0,'triangle',45)
    note(320,.12,.045,.06,'triangle',110)
  }
  if(id==='returnLand'){
    note(150,.3,.16,0,'triangle',38)
    note(784,.43,.045,.09)
  }
  if(id==='respawn')[392,587,784].forEach((f,i)=>note(f,.26,.055,i*.045,'sine'))
  if(id==='land'||id==='higher'||id==='bump')note(150,.14,.12,0,'triangle',48)
  if(id==='higher')note(880,.45,.042,.03)
  // Leave the pitched accents to the score. Only the landing, metal
  // in the knight's hands and the lock and gate sound in the foreground.
  if(id==='arrival')note(148,.32,.09,0,'triangle',64)
  if(id==='take')note(670,.12,.028,0,'triangle',390)
  if(id==='unlock'){
    note(670,.14,.042,0,'triangle',390)
    note(1568,.38,.021,.07)
    note(155,.36,.065,.15,'triangle',76)
  }
  if(id==='gate'){
    note(78,.92,.052,0,'triangle',131)
    for(let i=0;i<8;i++)note(231,.105,.026,i*.098,'triangle',85)
  }
}
