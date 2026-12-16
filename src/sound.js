let context, next=0, beat=0, channel
export function unlock(){
  if(!window.AudioContext)return
  if(!context){
    context=new AudioContext()
    channel=context.createGain()
    channel.connect(context.destination)
  }
  if(context.state==='suspended')context.resume()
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
  channel.gain.setTargetAtTime(game.muted||game.mode==='pause'||game.consoleOpen||document.hidden?0:1,context.currentTime,.015)
}
export function music(game){
  if(!context||game.muted||game.mode!=='play'||context.currentTime<next)return
  next=context.currentTime+.36
  const i=beat++%64, chord=Math.floor(i/8), root=[50,46,53,48,50,46,48,45][chord]
  const freq=m=>440*2**((m-69)/12)
  const motifs=[[0,7,12,15,19,15,12,7],[0,7,12,16,19,24,16,12],[0,12,16,19,24,19,16,7],[0,7,14,16,19,16,14,7]]
  if(i%8===0)note(freq(root-12),3.7,.105)
  note(freq(root+motifs[chord%4][i%8]),1.35,.043,0,'triangle')
  if(i%4===0)note(freq(root+24+(game.p.peak>210?7:0)),2,.032,.06)
}
export function effect(id){
  if(!context)return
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
  if(id==='play'||id==='victory'){
    const tones=id==='play'?[392,587,784]:[392,494,587,784,988,1175,1568]
    tones.forEach((f,i)=>note(f,1,.08,i*.105,'triangle'))
  }
}
