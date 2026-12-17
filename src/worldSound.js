import {surroundings,footfall,hammerRate,organKey,organRate} from './acoustics.js'
import {surface} from './surfaces.js'
import {approach} from './prologue.js'

// Heel resonance, frequency and strength of the scuff, then decay.
const boots={
  stone:[155,2350,.115,.077],wood:[108,920,.09,.13],
  earth:[93,560,.15,.115],grass:[77,3650,.063,.17],
  carpet:[87,780,.049,.12],tiles:[198,2760,.097,.083],
  ice:[285,4650,.063,.156],crack:[137,1380,.11,.105],
  ferry:[221,1750,.076,.114],spring:[264,2320,.072,.118]
}
const random=(a,b)=>a+Math.random()*(b-a)

export function createWorldSound(ctx,{ambient,effects,music}){
  // One short noise buffer supplies both the looping air and the transients.
  const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
  const samples=noise.getChannelData(0)
  for(let i=0;i<samples.length;i++)samples[i]=random(-1,1)
  function filtered(freq,q,loop=false){
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
    source.buffer=noise
    source.loop=loop
    filter.type='bandpass'
    filter.frequency.value=freq
    filter.Q.value=q
    source.connect(filter)
    return {source,filter}
  }
  function bed(freq,q){
    const {source,filter}=filtered(freq,q,true)
    const gain=ctx.createGain()
    gain.gain.value=0
    filter.connect(gain).connect(ambient)
    source.start(0,random(0,2))
    return (volume,shift=1)=>{
      filter.frequency.setTargetAtTime(freq*shift,ctx.currentTime,.45)
      gain.gain.setTargetAtTime(volume,ctx.currentTime,.32)
    }
  }
  const air=bed(345,1.45),vault=bed(155,1.7),water=bed(1150,.9),embers=bed(230,.8)
  let room,zone,detailAt=0,beat=0,nextMix=0,oldWalk=0,oldX=0
  function envelope(node,at,duration,volume,attack,target){
    const gain=ctx.createGain()
    gain.gain.setValueAtTime(0,at)
    gain.gain.linearRampToValueAtTime(volume,at+attack)
    gain.gain.exponentialRampToValueAtTime(.00001,at+duration)
    node.connect(gain).connect(target)
  }
  function tone(freq,duration,volume,end=freq,delay=0,attack=.011,target=room){
    const voice=ctx.createOscillator(),at=ctx.currentTime+delay
    voice.frequency.setValueAtTime(freq,at)
    voice.frequency.exponentialRampToValueAtTime(end,at+duration)
    envelope(voice,at,duration,volume,attack,target)
    voice.start(at)
    voice.stop(at+duration)
  }
  function rustle(freq,duration,volume,delay=0,target=room){
    const {source,filter}=filtered(freq,.95)
    const at=ctx.currentTime+delay
    envelope(filter,at,duration,volume,.005,target)
    source.start(at,random(0,2))
    source.stop(at+duration)
  }
  function step(material){
    const hit=(hz,d,v,end,delay)=>tone(hz,d,v,end,delay,.011,effects)
    const scuff=(hz,d,v,delay)=>rustle(hz,d,v,delay,effects)
    const [pitch,freq,gain,length]=boots[material]
    const f=pitch*random(.91,1.09)
    const soft=['grass','carpet','earth'].includes(material)
    hit(f,length,soft ? .047 : .079,f*.46)
    scuff(freq*random(.84,1.16),length,gain)
    if(material==='grass')scuff(2100,.114,.046,.039)
    else if(material==='earth')scuff(1420,.072,.084,.026)
    else if(material==='wood')hit(f*2.15,.095,.026,f*1.8,.021)
    else if(!soft)hit(f*3.1,.063,.017,f*2.9,.016)
    if(!zone.birds)scuff(freq*.62,.155,gain*.19,.07)
  }
  function birds(onBalcony){
    const f=random(1560,2550)
    const v=random(.012,.025)*(onBalcony ? .33 : 1)
    tone(f,.146,v,f*1.57,0,.048)
    tone(f*1.4,.102,v*.8,f*.87,.122,.025)
    if(Math.random()<.75){
      tone(f*1.12,.119,v,f*1.48,.29,.03)
      tone(f*1.35,.174,v*.62,f*.77,.415,.04)
    }
  }
  function detail(onBalcony){
    if(zone.birds){
      birds(onBalcony)
      return onBalcony?random(9,16):random(2.7,7.2)
    }
    switch(zone.kind){
      case 'dungeon':case 'cistern':{
        const f=random(510,930)
        tone(f,.15,.025,f*1.58)
        tone(f,.32,.007,f*1.4,.115)
        return random(1.7,4.7)
      }
      case 'kitchen':case 'foundry':
        rustle(random(1500,4600),.089,zone.fire*.089)
        tone(random(230,440),.08,zone.fire*.035,83)
        return random(.12,.67)
      case 'bells':{
        const f=Math.random()<.5?293.66:220
        for(const n of [1,2.01,2.69,4.13])tone(n*f,3.8/Math.sqrt(n),.048/n)
        return random(5.1,8.4)
      }
      case 'library':case 'archive':
        rustle(3430,.49,.038)
        rustle(1620,.27,.055,.16)
        return random(3.4,6.9)
      case 'stars':case 'chapel':
        for(const f of [146.83,220,293.66])tone(f,4.2,.013,f,0,.93)
        return random(4.6,7.5)
      default:return Infinity
    }
  }
  function mechanism(t){
    const {kind}=zone
    const rate=kind==='foundry'?hammerRate:kind==='shrine'?organRate:
      kind==='clock'?1:kind==='orrery' ? .5 : 0
    const count=Math.floor(t*rate)
    if(count!==beat&&beat>=0&&rate){
      if(kind==='foundry'){
        rustle(1640,.215,.16)
        tone(148,.24,.082,62)
        tone(1130,.83,.035)
        tone(2541,.46,.017)
      }else if(kind==='shrine'){
        const f=293.66*2**(organKey(t)/12)
        tone(f,1.45,.039,f,0,.115)
        tone(f/2,1.53,.031,f/2,0,.135)
      }else{
        rustle(count%2?1750:2240,.068,.085)
        tone(count%2?407:543,.123,.033)
      }
    }
    beat=count
  }
  return (game,time)=>{
    const {mode,story}=game
    const p=mode==='intro'?approach(game.p,time-game.opened).actor:story?.p??game.p
    if(time>=nextMix){
      const idle=mode==='celebrate'||mode==='win'
      const place=idle?{kind:'quiet'}:surroundings(p,story)
      if(zone?.kind!==place.kind){
        // Fade the previous room's ringing metal or birds even mid-phrase.
        if(room)room.gain.setTargetAtTime(0,ctx.currentTime,.09)
        room=ctx.createGain()
        room.connect(place.kind==='shrine'?music:ambient)
        detailAt=time+(mode==='home'?random(4,7):random(.32,1.24))
        beat=-1
      }
      zone=place
      const hush=story?.phase==='talk'||game.reading ? .37 : mode==='home' ? .22 : 1
      const gust=.31*Math.sin(time*.91)+.19*Math.sin(time*1.79)
      air(idle?0:zone.wind*hush*.094*(1+gust),1+gust*.48)
      vault(idle||zone.birds?0:.091,1+.12*Math.sin(time*.69))
      water(idle?0:zone.water*(.042+.007*Math.cos(time*3)),1+.16*Math.sin(time*2.71))
      embers(idle?0:zone.fire*.108,1+.22*Math.sin(time*4.8))
      nextMix=time+.065
    }
    if(mode==='play'||mode==='intro'){
      if(footfall(p,oldWalk,oldX))step(surface(p.on,p.x))
      mechanism(p.elapsed)
    }
    oldWalk=p.walk
    oldX=p.x
    if(time>=detailAt&&story?.phase!=='talk'&&!game.reading)detailAt=time+detail(mode==='home')
    return zone.kind
  }
}
