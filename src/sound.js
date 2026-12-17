let context, channel, strings, flute, dawnBus, elder, syllable
const freq=m=>440*2**((m-69)/12)
export function unlock(resume=true){
  if(!window.AudioContext)return
  if(!context){
    context=new AudioContext()
    channel=context.createGain()
    channel.gain.value=0
    channel.connect(context.destination)
    const wave=partials=>context.createPeriodicWave(new Float32Array(partials.length),partials)
    strings=wave([0,1,.51,.29,.12,.08,.04,.05,.02])
    flute=wave([0,1,.16,.07,.025])
    elder=wave([0,1,.68,.76,.32,.11,.08,.04])
    dawnBus=context.createGain()
    dawnBus.connect(channel)
    // A single, quiet reflection off the other side of the valley.
    const echo=context.createDelay(),level=context.createGain()
    echo.delayTime.value=.48
    level.gain.value=.16
    dawnBus.connect(echo).connect(level).connect(channel)
  }
  if(resume&&context.state==='suspended')context.resume().catch(()=>{})
  return context
}
function note(f,length,volume,delay=0,wave='sine',end=f){
  const o=context.createOscillator(), v=context.createGain(), a=context.currentTime+delay
  o.type=wave
  o.frequency.setValueAtTime(f,a)
  o.frequency.exponentialRampToValueAtTime(end,a+length)
  v.gain.setValueAtTime(.0001,a)
  v.gain.exponentialRampToValueAtTime(volume,a+.015)
  v.gain.exponentialRampToValueAtTime(.0001,a+length)
  o.connect(v).connect(channel)
  o.start(a)
  o.stop(a+length)
}
export function audio(game){
  if(!context)return
  const silent=game.muted||game.mode==='pause'||game.mode==='exit'||game.consoleOpen||document.hidden
  if(syllable&&(silent||game.story?.phase!=='talk'||game.story.age===0)){
    const now=context.currentTime
    syllable.gain.cancelScheduledValues(now)
    syllable.gain.setTargetAtTime(0,now,.005)
    syllable=null
  }
  channel.gain.setTargetAtTime(silent?0:1,context.currentTime,.015)
}
// Paso del Alba, in 6/8. Each bar starts with a lute voicing, followed by
// the flute's entries as [eighth within bar, pitch, length in eighths].
const G=[43,50,55,59,62],D=[42,50,57,62,66],Em=[40,47,55,59,64]
const C=[48,55,60,64,67],Am=[45,52,57,60,64],Bm=[47,54,59,62,66]
const dawn=[
  [G, [0,67,3],[4,62,1],[5,64,1]],
  [D, [0,66,3],[3,69,2],[5,66,1]],
  [Em,[0,64,3],[3,67,2],[5,71,1]],
  [C, [0,69,1],[1,67,2],[3,64,2]],
  [G, [0,62,4],[4,59,1],[5,62,1]],
  [Am,[0,64,3],[3,69,2],[5,72,1]],
  [C, [0,71,1],[1,69,1],[2,67,3]],
  [D, [0,66,2],[2,62,2]],
  [Em,[0,71,3],[3,74,2],[5,71,1]],
  [Bm,[0,66,3],[4,69,1],[5,71,1]],
  [C, [0,67,3],[3,64,2],[5,67,1]],
  [G, [0,62,4]],
  [Am,[0,64,2],[2,67,1],[3,69,3]],
  [Em,[0,71,2],[2,67,2],[4,64,1]],
  [C, [0,67,3],[3,64,2],[5,62,1]],
  [D, [0,66,2],[2,62,2]]
]
const eighth=.32
let dawnBeat=0,dawnNext=0
function voice(wave,pitch,start,length,volume){
  const o=context.createOscillator(),v=context.createGain()
  const wind=wave===flute
  o.setPeriodicWave(wave)
  o.frequency.value=freq(pitch)
  v.gain.setValueAtTime(0,start)
  v.gain.linearRampToValueAtTime(volume,start+(wind ? .085 : .006))
  if(wind){
    o.detune.setValueAtTime(-12,start)
    o.detune.linearRampToValueAtTime(0,start+.08)
    // Let the longer notes settle before adding a light vibrato.
    for(let i=0;.3+i*.1<length;i++){
      o.detune.linearRampToValueAtTime(i%2?-6:6,start+.3+i*.1)
    }
    v.gain.linearRampToValueAtTime(volume*.69,start+length-.09)
  }
  v.gain.exponentialRampToValueAtTime(.0001,start+length)
  o.connect(v).connect(dawnBus)
  o.start(start)
  o.stop(start+length)
}
function playDawn(quiet){
  const now=context.currentTime
  if(dawnNext>now+.08)return
  const start=Math.max(now+.01,dawnNext)
  dawnNext=start+eighth
  const bar=Math.floor(dawnBeat/6),step=dawnBeat%6
  const [chord,...melody]=dawn[bar%dawn.length]
  const pattern=bar%2?[0,1,3,2,4,3]:[0,1,2,4,3,1]
  const level=quiet ? .52 : 1
  const accent=[.105,.056,.042,.062,.044,.035][step]
  voice(strings,chord[pattern[step]],start,step===0?2.8:1.55,level*accent)
  for(const [at,pitch,length] of melody){
    if(at===step)voice(flute,pitch,start+.025,length*eighth+.055,.052*level)
  }
  dawnBeat++
}
export function music(game){
  if(context?.state!=='running'||game.muted||document.hidden)return
  if(game.mode==='home'||game.mode==='camp'||game.mode==='title'||game.mode==='play'||game.mode==='countdown'){
    playDawn(game.story?.phase==='talk')
  }
}
// A quick pitch scoop into a rounded vowel, then a soft falling release.
function blub(pitch,length){
  const now=context.currentTime,o=context.createOscillator(),v=context.createGain()
  o.setPeriodicWave(elder)
  o.frequency.setValueAtTime(pitch*.56,now)
  o.frequency.exponentialRampToValueAtTime(pitch*1.18,now+.22*length)
  o.frequency.exponentialRampToValueAtTime(pitch,now+.59*length)
  o.frequency.exponentialRampToValueAtTime(pitch*.73,now+length)
  v.gain.setValueAtTime(0,now)
  v.gain.linearRampToValueAtTime(.133,now+.013)
  v.gain.linearRampToValueAtTime(.089,now+.58*length)
  v.gain.exponentialRampToValueAtTime(.0001,now+length)
  o.connect(v).connect(channel)
  o.start(now)
  o.stop(now+length)
  syllable=v
}
export function effect(id,pitch,length){
  if(!context)return
  if(id==='blub')return blub(pitch,length)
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
  if(id==='bell'){
    note(523,1.8,.11)
    note(1048,1.1,.046)
    note(1573,.66,.025)
  }
  if(id==='break'){
    note(85,.24,.055,0,'sawtooth',32)
    for(let i=0;i<4;i++)note(310-i*49,.09,.05,i*.047,'triangle',64)
  }
  if(id==='rebuild'){
    note(210,.12,.07,0,'triangle',102)
    note(1175,.31,.029,.035,'sine',1180)
  }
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
  if(id==='crest'){
    note(196,1.4,.085)
    for(const f of [784,1175,1568])note(f,1.55,.045,.27)
  }
  if(id==='vista')[294,440,587,740,880,1175].forEach((f,i)=>note(f,2.1,.07,i*.29))
  if(id==='arrival'){
    note(148,.32,.13,0,'triangle',64)
    note(147,2.4,.092)
    note(220,2.1,.055,.12)
  }
  if(id==='take'){
    note(670,.14,.059,0,'triangle',390)
    note(1568,.56,.037,.07)
  }
  if(id==='lift')[294,370,440,587,740,880].forEach((f,i)=>note(f,1.2,.047,i*.147))
  if(id==='coronation'){
    note(110,.29,.12,0,'triangle',49)
    for(const f of [147,294,440,587,740,1175])note(f,3.8,.056)
    note(2349,1.3,.03,.044)
  }
  if(id==='play')[392,587,784].forEach((f,i)=>note(f,1,.08,i*.105,'triangle'))
}
