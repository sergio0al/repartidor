import {texturedSky} from './landscape.js'
import {drawTower} from './tower.js'
import {drawEntrances,drawInterior,wellDescent} from './passageArt.js'
import {fadeTicks} from './interiors.js'
import {newTrack,recordInput,newGhost,advanceGhost,finishRun,loadBest} from './ghost.js'
import {drawGhost} from './shadow.js'
import {createLobby} from './lobby.js'
import {balconyRails,hearthLight} from './rooms.js'
import {dungeon,advance,progress,lines,vistaX,approach,approachTime} from './prologue.js'
import {drawBridge} from './bridge.js'
import {homecoming,returnCamera} from './homecoming.js'
import {dungeonView} from './dungeon.js'
import {companions,nightLights} from './secrets.js'
import {nearby,openEncounter} from './encounters.js'
import {travellers} from './travellers.js'
import {speak,nextPage} from './dialogue.js'
import {drawBirds,gusts,pennant} from './weather.js'
import {newRun,discover,step,DT,terrain,summit,START,W,H,standUp,toggleFlight,teleport,flags,pennants} from './climb.js'
import {setupAdmin} from './admin.js'
import {localPreview} from './localPreview.js'
import {updatePlace} from './places.js'
import {box,drawPlatform,seed,banner} from './stone.js'
import {summitView,epilogue} from './finale.js'
import {ceremony,cues} from './ceremony.js'
import {knight,openingKnight,coronation} from './knight.js'
import {renderUI,crown,pauseItems,playButton,winOffset,dialogueBox,journalBox} from './ui.js'
import {titleDelay} from './score.js'
import {menuLayout,settingsLayout,moveSelection} from './menu.js'
import {balcony} from './balcony.js'
import {unlock,effect,audio,listen,waitingForAudio,levels,setVolume} from './sound.js'

const canvas=document.querySelector('canvas'), screen=canvas.getContext('2d',{alpha:false})
const opening=document.createElement('canvas').getContext('2d')
opening.canvas.width=W
opening.canvas.height=H
function smooth(t){
  const u=Math.max(0,Math.min(1,t))
  return u*u*(3-2*u)
}
const actions=document.querySelector('#actions'), pad=document.querySelector('#touch')
const layers=[...terrain].reverse()
const sky=['alba','ocaso','luna'].map(name=>{
  const img=new Image()
  img.src='/'+name+'.png'
  return img
})
function read(key){
  try{return Number(localStorage.getItem('cima-'+key))||0}catch{return 0}
}
function save(key,value){
  try{localStorage.setItem('cima-'+key,value)}catch{}
}
const game={mode:'home',waiting:0,story:null,p:newRun(),settings:null,levels,muted:!!read('mute'),record:read('peak-v2'),touch:matchMedia('(pointer:coarse)').matches}
game.best=loadBest()
game.track=newTrack()

const keys=new Set(), particles=[]
let promptButton,speakerButton,aside=0
let buttons=[], hover='',cam=0, time=0, acc=0, last=performance.now()
const lobby=createLobby(room=>{
  game.room=room
  game.goAt=room.goAt
  game.countdown=3
  game.mode='countdown'
  game.reading=null
  game.story=null
  resetRun()
  sync()
},message=>{
  game.room=null
  game.notice={message,until:time+5}
})
function leaveRoom(){
  game.room?.close()
  game.room=null
}
addEventListener('pagehide',()=>{
  if(lobby.open)lobby.exit()
  leaveRoom()
})
function bounds(btn,x,y,w,h){
  Object.assign(btn.style,{left:x*100/canvas.width+'%',top:y*100/canvas.height+'%',width:w*100/canvas.width+'%',height:h*100/canvas.height+'%'})
}
// In a fresh tab sound may need a gesture. Expand the existing speaker
// target until playback starts, without changing the saved mute setting.
function updateSpeaker(){
  if(!speakerButton)return
  const pending=game.mode==='home'&&waitingForAudio()
  game.audioPending=pending
  const {x,y}=buttons.find(b=>b.id==='sound')
  const extra=pending||(game.settings&&game.muted)?110:0
  bounds(speakerButton,x-extra,y,21+extra,20)
  speakerButton.ariaLabel=speakerButton.title=pending?'Escuchar música':game.muted?'Activar sonido (M)':'Silenciar (M)'
  speakerButton.onclick=pending?unlock:()=>action('sound')
}
// Move just this target as the camera settles. Rebuilding the controls
// here would release the player's keys as soon as they walked past.
function locatePrompt(){
  if(!promptButton)return
  const person=nearby(game.p)
  promptButton.hidden=!person
  if(!person){game.prompt=null;return}
  const w=(person.speech?98:116)+(game.touch?8:0),h=21
  const x=person.x-w/2,y=Math.max(34,person.on.y-Math.round(cam)-71)
  if(game.prompt?.person===person&&game.prompt.y===y)return
  game.prompt={x,y,w,h,person}
  promptButton.ariaLabel=person.speech?'Hablar con don Lope':'Leer nota de '+person.name
  bounds(promptButton,x,y-7,w,h+14)
}
function clearKeys(){
  keys.clear()
  pad.querySelectorAll('button').forEach(el=>el.classList.remove('active'))
  if(game.story)Object.assign(game.story.p,{locked:false,charge:0,charging:false,aimTime:0})
  game.p.locked=false
  game.p.charge=0
  game.p.aimTime=0
  game.p.charging=false
}
function addSlider(item){
  const {id,text,x,top,w,h}=item
  const slider=document.createElement('input')
  slider.type='range'
  slider.min=0
  slider.max=100
  slider.value=levels[id]
  slider.ariaLabel=text
  slider.setAttribute('aria-valuetext',levels[id]+'%')
  bounds(slider,x,top,w,h)
  slider.onfocus=slider.onpointerenter=slider.onpointerdown=()=>{game.selection=id}
  slider.oninput=()=>{
    game.selection=id
    setVolume(id,slider.valueAsNumber)
    slider.setAttribute('aria-valuetext',slider.value+'%')
  }
  slider.onchange=()=>{
    if(id==='effects'&&levels.effects)effect('jump')
  }
  item.input=slider
  actions.append(slider)
}
function sync(keepKeys=false,showSettings=!!game.settings){
  if(!keepKeys)clearKeys()
  if(game.mode!=='play'&&game.mode!=='pause')aside=0
  const cover=game.mode==='home'||game.mode==='exit'
  game.menu=cover?menuLayout(innerWidth,innerHeight,game.mode==='exit',!!game.best):null
  const {width=W,height=H,portrait=false}=game.menu??{}
  game.settings=showSettings?settingsLayout(width,height,game.touch):null
  game.items=game.settings?.items??game.menu?.items??(game.mode==='pause'?pauseItems:null)
  canvas.parentElement.classList.toggle('portrait-menu',portrait)
  if(canvas.width!==width)canvas.width=width
  if(canvas.height!==height)canvas.height=height
  // During the pullback the controls fade with the logo but no longer accept clicks.
  if(game.mode!=='intro'){
    hover=''
    buttons=[]
  }
  actions.replaceChildren()
  promptButton=null
  speakerButton=null
  game.audioPending=false
  game.prompt=null
  pad.hidden=!(game.touch&&game.mode==='play'&&!game.reading&&(!game.story||game.story.phase==='climb'))
  audio(game)
  if(game.mode==='cell'){
    const wake=document.createElement('button')
    wake.ariaLabel='Despertar al caballero'
    wake.style.inset='0'
    wake.onclick=()=>action('wake')
    actions.append(wake)
    return
  }
  if(['celebrate','intro','vista','countdown'].includes(game.mode))return
  const items=game.items
  function add(id,x,y,w,h,desc,locked=false){
    if(['sound','full','pause'].includes(id))x+=canvas.width-480
    else if(!['next','interact','read','dismiss'].includes(id)&&!game.menu&&!game.settings){
      x+=(W-480)/2+(game.mode==='win'?winOffset:0)
      y+=(H-270)/2
    }
    buttons.push({id,x,y})
    const btn=document.createElement('button')
    btn.ariaLabel=desc
    btn.disabled=locked
    // Keep the full line accessible without spoiling it in a hover tooltip.
    if(!['next','interact','read'].includes(id))btn.title=locked?desc+' · Próximamente':desc
    bounds(btn,x,y,w,h)
    btn.onpointerenter=btn.onfocus=()=>{
      if(locked)return
      hover=id
      if(items?.some(item=>item.id===id))game.selection=id
    }
    btn.onpointerleave=()=>hover=''
    btn.onclick=()=>action(id)
    actions.append(btn)
    return btn
  }
  if(game.mode==='title')add('play',...playButton,'Jugar')
  if(game.mode==='play'&&game.story?.phase==='talk'){
    add('next',...dialogueBox(game.story),lines[game.story.page].join(' ')+' Continuar')
  }
  if(game.mode==='play'&&!game.story){
    const reading=game.reading
    if(!reading){
      promptButton=add('interact',0,0,0,0,'Interactuar')
      locatePrompt()
    }else if(reading.person.entries){
      add('read',...journalBox,reading.person.entries.flat().join(' ')+' Cerrar')
    }else{
      const rect=dialogueBox(reading)
      add('read',...rect,reading.pages[reading.page].rows.join(' ')+' Continuar')
      add('dismiss',rect[0]+rect[2]-26,rect[1]-3,30,30,'Cerrar conversación (Esc)')
    }
  }
  if(game.mode==='play')add('pause',451,8,21,20,'Pausa (Esc)')
  if(items){
    game.selection=items[0].id
    // Let a tap land in the gap beside a compact button on touchscreens.
    const padY=game.touch?(game.menu?4:2):0
    for(const item of items){
      if(item.slider)addSlider(item)
      else add(item.id,item.x,item.top-padY,item.w,item.h+2*padY,item.text,item.locked)
    }
    if(game.mode==='exit')return
  }else if(game.mode==='win'){
    add('resume',172,153,136,25,'Repetir')
    add('menu',172,187,136,18,'Menú principal')
  }
  const right=game.mode==='play'?425:451
  speakerButton=add('sound',right-26,8,21,20,'Sonido')
  updateSpeaker()
  if(document.fullscreenEnabled)add('full',right,8,21,20,'Pantalla completa (F)')
}
canvas.addEventListener('click',()=>{
  if(game.mode==='home'&&!game.muted)unlock()
})
addEventListener('resize',()=>{
  if(!game.menu)return
  const selected=game.selection
  sync()
  game.selection=selected
})
function resetRun(opponent=null){
  game.p=newRun()
  game.place=null
  game.announced=null
  game.track=newTrack()
  game.ghost=opponent?newGhost(opponent):null
  game.newBest=false
  cam=0
  aside=0
  particles.length=0
}
function action(id){
  if(game.items?.some(item=>item.id===id&&item.locked))return
  unlock()
  if(id==='room'){
    lobby.openRoom()
    return
  }
  if(id==='ghost'&&!game.best)return
  if(id==='ghost'){
    leaveRoom()
    resetRun(game.best)
    game.reading=null
    game.story=null
    game.hudStart=time
    game.mode='play'
    sync()
    return
  }
  if(id==='settings'||id==='back'){
    sync(false,id==='settings')
    if(id==='back')game.selection='settings'
    return
  }
  if(id==='interact'){
    if(game.mode!=='play'||game.story||game.reading)return
    const reading=openEncounter(game.p)
    if(!reading)return
    game.reading=reading
    game.p.walk=0
    if(reading.person.entries)effect('paper')
    sync()
    return
  }
  if(id==='read'||id==='dismiss'){
    const reading=game.reading
    if(!reading||game.mode!=='play')return
    if(id==='dismiss'||reading.person.entries||nextPage(reading))game.reading=null
    sync()
    return
  }
  if(id==='next'){
    advance(game.story)
    sync()
    return
  }
  if(id==='sound'){
    game.muted=!game.muted
    save('mute',+game.muted)
    audio(game)
    updateSpeaker()
    speakerButton?.blur()
    return
  }
  if(id==='full'){
    document.activeElement?.blur()
    const promise=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
    promise?.catch(()=>{})
    return
  }
  if(id==='exit'){
    // A normal browser tab may refuse to close. Leave a way back in that case.
    game.mode='exit'
    sync()
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
    if(window.opener||history.length===1)window.close()
    return
  }
  if(id==='start'){
    leaveRoom()
    resetRun()
    // Keep the last balcony frame for a short fade through shadow.
    // A portrait menu changes aspect ratio, so only fade in the cell there.
    if(!game.menu.portrait){
      game.audioPending=false
      draw()
      opening.drawImage(canvas,0,0)
    }
    game.story=dungeon()
    game.story.entered=time
    game.story.fadeOut=game.menu.portrait?0:.32
    game.waiting=0
    game.mode='cell'
  }else if(id==='wake'){
    game.mode='play'
    effect('rise')
  }else if(id==='play'){
    game.mode='intro'
    game.opened=time
  }else if(id==='pause')game.mode='pause'
  else if(id==='resume'&&game.mode==='pause')game.mode='play'
  else if(id==='menu'||id==='reset'||id==='resume'){
    game.reading=null
    if(id==='menu')leaveRoom()
    resetRun(id==='resume'&&game.ghost?game.best:null)
    game.story=id!=='menu'&&game.story?dungeon():null
    game.hudStart=null
    if(id==='menu'){
      game.mode='home'
    }else{
      game.mode='play'
      if(game.story)effect('rise')
    }
  }
  sync()
}
const admin=setupAdmin(({fly,destination})=>{
  unlock()
  game.reading=null
  if(game.mode==='title'||game.p.won||game.story)game.p=newRun()
  game.story=null
  game.mode='play'
  particles.length=0
  sync()
  if(fly)toggleFlight(game.p)
  else teleport(game.p,destination)
  cam=Math.min(0,Math.max(summit.y-START,game.p.y-START))
  if(game.p.won)event('victory')
  else if(destination)effect('respawn')
},open=>{
  clearKeys()
  game.consoleOpen=open
  audio(game)
})
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(lobby.open||game.mode==='countdown')return
  if(game.settings){
    const row=game.items.find(item=>item.id===game.selection)
    const key=e.code
    if(key==='Escape'||key==='KeyP'){
      e.preventDefault()
      if(!e.repeat)action('back')
      return
    }
    if(key==='F2')return
    if(row?.slider&&e.target.tagName!=='BUTTON'){
      if(key==='Enter'||key==='Space'){
        e.preventDefault()
        if(!e.repeat)action('back')
        return
      }
      const step=e.shiftKey?1:5
      const value=levels[row.id]
      const positions={ArrowLeft:value-step,KeyA:value-step,ArrowRight:value+step,KeyD:value+step,Home:0,End:100}
      if(key in positions){
        e.preventDefault()
        row.input.value=positions[key]
        row.input.oninput()
        if(!e.repeat)row.input.onchange()
        return
      }
    }
  }
  if(e.code==='F2'){
    e.preventDefault()
    if(!e.repeat&&!game.room)admin.toggle()
    return
  }
  if(admin.open)return
  const key=e.code
  if(game.mode==='celebrate'||game.mode==='vista'){
    if(key==='KeyM'&&!e.repeat)action('sound')
    return
  }
  if(game.mode==='cell'){
    if(e.repeat||['Tab','Shift','CapsLock','Escape'].includes(e.key))return
    e.preventDefault()
    action('wake')
    return
  }
  const items=game.items
  if(items&&['ArrowUp','ArrowDown','KeyW','KeyS'].includes(key)){
    e.preventDefault()
    if(game.audioPending)unlock()
    const dir=key==='ArrowUp'||key==='KeyW'?-1:1
    document.activeElement?.blur()
    game.selection=moveSelection(items,game.selection,dir)
    return
  }
  if(e.target.tagName==='BUTTON'&&(key==='Enter'||key==='Space'))return
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key))e.preventDefault()
  if(e.repeat)return
  if(game.mode==='intro'){
    if(['KeyA','KeyD','ArrowLeft','ArrowRight','Space'].includes(key))keys.add(key)
    return
  }
  if(game.mode==='play'&&game.story?.phase==='talk'&&['Enter','Space','KeyE'].includes(key)){
    action('next')
    return
  }
  if(game.mode==='play'&&!game.story){
    if(game.reading){
      if(['KeyE','Enter','Space'].includes(key))return action('read')
      if(key==='Escape')return action('dismiss')
      if(!['KeyP','KeyM','KeyF'].includes(key))return
    }else if(key==='KeyE')return action('interact')
  }
  if(items&&(key==='Enter'||key==='Space'))action(game.selection)
  else if(game.mode==='exit'){
    if(key==='Escape')action('menu')
  }
  else if(key==='KeyM')action('sound')
  else if(key==='KeyF')action('full')
  else if(key==='Escape'||key==='KeyP'){
    if(game.mode==='pause')action('resume')
    else if(game.mode==='play')action('pause')
  }else if(key==='Enter'||(key==='Space'&&['title','win'].includes(game.mode))){
    action(game.mode==='title'?'play':game.mode==='play'?'pause':'resume')
  }else if(game.mode==='play'){
    if(!standUp(game.p,key))keys.add(key)
  }
})
addEventListener('keyup',e=>keys.delete(e.code))
for(const el of pad.children){
  const k=el.dataset.key
  el.onpointerdown=e=>{
    e.preventDefault()
    el.setPointerCapture(e.pointerId)
    if(!standUp(game.p,k))keys.add(k)
    el.classList.add('active')
  }
  el.onlostpointercapture=()=>{keys.delete(k);el.classList.remove('active')}
}
function pause(){
  if(admin.open)return
  if(game.mode==='intro')clearKeys()
  if(game.mode==='play'){game.mode='pause';sync()}
}
addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause()
  audio(game)
})
function event(id){
  const {p}=game
  if(id==='wing'||id==='dig'||id==='grip'||id==='hoof'||id==='returnLand')return effect(id)
  if(id==='respawn')effect(p.rescue)
  else effect(id==='victory'?'arrival':id)
  if(!p.assisted&&p.peak>game.record){game.record=p.peak;save('peak-v2',p.peak)}
  if(id==='passage'||id==='enter'||id==='emerge'){
    particles.length=0
    if(id!=='passage')cam=p.inside?0:p.y-START
    return
  }
  if(id==='respawn'){
    clearKeys()
    cam=0
    particles.length=0
    return
  }
  if(id==='victory'){
    if(!game.room){
      const previous=game.best
      game.best=finishRun(p,game.track,previous)
      game.newBest=game.best===game.track
    }
    particles.length=0
    game.mode='celebrate'
    game.arrival=time
    p.impact=0
    sync()
    return
  }
  if(id==='rise')return
  if(id==='crash'){
    clearKeys()
    for(let i=0;i<20;i++){
      const side=i%2?1:-1
      particles.push({x:p.x+side*7,y:p.y-2,vx:side*(26+Math.random()*79),
        vy:-Math.random()*52,life:.17+Math.random()*.22,dust:true})
    }
  }
  if(['ceiling','ricochet','double','bird'].includes(id)){
    const side=id!=='ceiling'
    for(let i=0;i<9;i++){
      particles.push({x:p.x-(side?p.face*6:0),y:p.y-(side?15:30),
        vx:(side?p.face*50:0)+Math.random()*88-44,vy:Math.random()*100-48,life:.07+Math.random()*.15})
    }
    return
  }
  const jump=id==='jump'
  const count=jump?10: p.hard?19:8
  for(let n=0;n<count;n++){
    const side=n%2?1:-1
    particles.push({x:p.x+side*4,y:p.y-2,vx:side*(18+Math.random()*47)-(jump?p.vx*.12:0),
      vy:-Math.random()*(p.hard?69:37),life:.11+Math.random()*.19})
  }
}
function update(){
  if(game.mode==='exit'||admin.open)return
  if(game.mode==='pause'){
    if(game.settings)listen(game,time)
    return
  }
  time+=DT
  updatePlace(game,time)
  listen(game,time)
  if(game.mode==='home'&&game.audioPending!==waitingForAudio())updateSpeaker()
  if(game.mode==='countdown'){
    const remaining=Math.max(0,Math.ceil((game.goAt-performance.now())/1000))
    if(!remaining){
      game.mode='play'
      game.hudStart=time
      sync()
    }else game.countdown=remaining
    return
  }
  if(game.mode==='cell'){game.waiting+=DT;return}
  if(game.mode==='vista'||game.mode==='title'){
    game.titleAge+=DT
    if(game.mode==='vista'&&game.titleAge>=titleDelay){
      game.mode='title'
      sync()
    }
    return
  }
  if(game.mode==='intro'){
    if(time-game.opened>=approachTime){
      game.mode='play'
      game.hudStart=time
      sync(true)
    }
    return
  }
  if(game.mode==='celebrate'){
    cam+=(summit.y-START-cam)*DT*6
    const age=time-game.arrival
    for(const [at,id] of cues)if(age>=at&&age-DT<at)effect(id)
    if(age>=ceremony.results){
      game.mode='win'
      sync()
    }
    return
  }
  if(game.mode!=='play')return
  const held=(a,b)=>Number(keys.has(a)||keys.has(b))
  const dir=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
  game.aimingRight=dir>0
  if(game.story){
    const state=game.story,phase=state.phase
    progress(state,dir,keys.has('Space'),effect)
    if(phase!==state.phase){
      if(state.phase==='vista'){
        game.story=null
        game.mode='vista'
        game.titleAge=0
      }
      sync(phase==='rise')
    }
    return
  }
  const p=game.p
  // Give the seated knight room in the shot, without moving the player's
  // actual foothold. Ease back as soon as the conversation is dismissed.
  const speaker=game.reading?.person.speech&&game.reading.person
  const distance=speaker?p.x-speaker.x:0
  const targetOffset=speaker?(distance>0?1:-1)*Math.max(0,39-Math.abs(distance)):0
  aside+=Math.max(-180*DT,Math.min(180*DT,targetOffset-aside))
  if(game.reading){
    // Keep the music and dialogue clock alive without consuming run time.
    const reading=game.reading
    if(reading.person.speech)speak(reading,(_,i)=>effect('lope',i))
    cam+=(p.y-START-cam)*DT*9
    return
  }
  const vertical=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
  if(!p.assisted&&!game.room)recordInput(game.track,p,dir,keys.has('Space'))
  if(game.ghost)advanceGhost(game.ghost)
  step(p,dir,keys.has('Space'),event,vertical)
  discover(p,DT,effect)
  // Hold the view during takeoff, then follow without jerking at the apex.
  const target=p.inside?0:p.flying?p.y-H*.58:p.on?p.y-START:Math.min(p.y-205,Math.max(cam,p.y-266))
  cam+=(target-cam)*DT*(p.vy>330?12:8)
  cam=Math.min(0,Math.max(summit.y-START,cam))
  for(let i=particles.length-1;i>=0;i--){
    const q=particles[i]
    q.x+=q.vx*DT
    q.y+=q.vy*DT
    q.vy+=115*DT
    q.life-=DT
    if(q.life<0)particles.splice(i,1)
  }
}
const random=seed(87)
const dust=Array.from({length:42},()=>[random(480),random(270),random(8)+2])
function background(c){
  const alt=Math.max(0,-cam)
  const {width,height}=canvas
  c.imageSmoothingEnabled=false
  for(let i=0;i<3;i++){
    const a=i===0?1:Math.min(1,Math.max(0,(alt-(i===1?935:2380))/160))
    if(!a||!sky[i].naturalWidth)continue
    c.globalAlpha=a
    const dy=Math.round(5*Math.sin(alt/120))
    c.drawImage(texturedSky(sky[i]),-5,dy-5,width+10,height+10)
  }
  c.globalAlpha=1
  c.imageSmoothingEnabled=false
  for(let i=0;i<5;i++){
    const x=Math.round(width+55-((time*9+340+i*8)%(width+130)))
    const y=Math.round(134+Math.sin(i*2)*4+i*2+Math.sin(time+i)*2+cam*-.025)
    const flap=Math.sin(time*5+i)>.1?-1:1
    box(c,'#53455f',x,y,2)
    box(c,'#53455f',x-2,y+flap,2)
    box(c,'#53455f',x+2,y+flap,2)
  }
}
function sunlight(opacity){
  screen.globalAlpha=opacity
  box(screen,'#fff4d0',0,0,W,H)
  screen.globalAlpha=1
}
function drawExterior(c){
  gusts(c,cam,game.p.elapsed)
  nightLights(c,cam,game.p.elapsed)
  drawTower(c,Math.round(cam),game.p)
  hearthLight(c,cam,game.p.elapsed)
  for(const s of layers){
    // Debris can still be falling through the frame after its slab leaves it.
    if(s.y-cam>450||s.y+s.depth<cam-(s.type==='crack'?175:44))continue
    if(pennants.has(s.id))pennant(c,s.x+5,s.y,time)
    else if(flags.includes(s)){
      banner(c,s.x+(s.id===0?56:s.id===108?8:Math.floor(s.w*.66)),s.y,time)
    }
    if(s===summit&&!game.p.won)crown(c,s.x+s.w/2,s.y-25+Math.round(Math.sin(time*3)*2))
    drawPlatform(c,s,game.p)
  }
  drawEntrances(c,game.p,cam)
  travellers(c,Math.round(cam),time,game.p,game.reading)
  drawBirds(c,cam,game.p.elapsed)
}
function draw(){
  locatePrompt()
  if(game.story){
    dungeonView(screen,game.story,time,sky[0])
    renderUI(screen,game,time,buttons,hover)
    const {entered=-1,fadeOut=0}=game.story
    const age=time-entered
    if(age<fadeOut+.58&&game.mode!=='pause'){
      if(age<fadeOut)screen.drawImage(opening.canvas,0,0)
      screen.globalAlpha=age<fadeOut?smooth(age/fadeOut):1-smooth((age-fadeOut)/.58)
      box(screen,'#100e21',0,0,W,H)
      screen.globalAlpha=1
    }
    if(game.mode==='play'&&game.story.phase==='leave'){
      sunlight(smooth(1-(vistaX-game.story.p.x)/75))
    }
    return
  }
  if(game.menu){
    balcony(screen,game.p,time,sky[1])
    if(lobby.open)lobby.draw(time)
    else renderUI(screen,game,time,buttons,hover)
    return
  }
  const {inside,transition}=game.p
  if(!inside)background(screen)
  const leaving=game.mode==='intro'
  const intro=leaving||game.mode==='vista'||game.mode==='title'
  const age=leaving?time-game.opened:0
  const crossing=intro?approach(game.p,age):null
  // Compose opaque pixel art at integer coordinates. Fractionally scaled
  // fillRects otherwise leave translucent seams between adjacent pixels.
  const returning=game.p.respawning>0
  const camera=returning?returnCamera(game.p):null
  const ending=game.p.won
  const finaleAge=ending?time-game.arrival:0
  let c=intro||returning||ending?opening:screen
  if(c===opening)c.clearRect(0,0,W,H)
  c.save()
  const shock=game.p.down?Math.max(0,game.p.impact-.10):0
  const shake=Math.round(shock*16*Math.sin(shock*113))
  c.translate(crossing?.pan??camera?.pan??0,shake-Math.round(cam))
  if(crossing||camera?.pan)drawBridge(c)
  if(inside)drawInterior(c,game.p)
  else drawExterior(c)
  c.globalAlpha=1
  if(game.ghost?.p.inside===inside&&!intro&&!ending)drawGhost(c,game.ghost.p,cam)
  if(game.room?.rival.inside===inside&&!ending){
    const rival=game.room.rival
    if(Number.isFinite(rival.x)&&Number.isFinite(rival.y)&&rival.y>=cam-40&&rival.y<=cam+H+70){
      if(rival.respawning>0)homecoming(c,rival,time)
      else knight(c,rival,time)
      for(let i=0;i<4;i++)box(c,'#79f8ff',rival.x-3+i,rival.y-49+i,7-2*i)
    }
  }
  if(crossing)openingKnight(c,crossing.actor,time,crossing.turn)
  else if(returning)homecoming(c,game.p,time)
  else if(ending)coronation(c,game.p,time,finaleAge,summit.x+summit.w/2,crown)
  else if(game.reading?.person.speech||aside){
    const p=game.p
    const face=game.reading?p.x<=game.reading.person.x?1:-1:p.face
    knight(c,{...p,face,x:p.x+aside},time)
  }
  else if(!inside&&transition>0&&game.p.passage===1)wellDescent(c,game.p,time)
  else knight(c,game.p,time)
  if(!inside){
    balconyRails(c,cam)
    companions(c,game.p)
  }
  for(const q of particles){
    if(q.dust){
      const size=Math.ceil(q.life*12)
      box(c,'#d4ad8ddd',q.x,q.y,size+1,size)
      box(c,'#ffecb7',q.x,q.y,size,1)
    }else box(c,'#ffeeb8',q.x,q.y,q.life>.16?2:1,1)
  }
  c.restore()
  if(crossing){
    const pullback=smooth(age/approachTime)
    const extra=game.mode==='vista' ? .16*(1-smooth((game.titleAge-.7)/2.26)):0
    const zoom=1+(W/480-1)*(1-pullback)+extra
    const y=Math.round((H*.82-START)*(1-pullback)+START*(1-zoom))
    const focus=crossing.pan+crossing.actor.x
    screen.drawImage(c.canvas,-Math.round(extra*focus),y,Math.round(W*zoom),Math.round(H*zoom))
    c=screen
  }else if(returning){
    const {zoom,pivot}=camera
    screen.drawImage(c.canvas,0,Math.round(pivot*(1-zoom)),Math.round(W*zoom),Math.round(H*zoom))
    c=screen
  }else if(ending){
    summitView(screen,c.canvas,finaleAge)
    c=screen
  }
  for(const [u,v,k] of dust){
    const x=(u*canvas.width/480+canvas.width-(time*k)%canvas.width)%canvas.width,y=(v*canvas.height/270+Math.sin(time+u)*4+canvas.height-cam*.7)%canvas.height
    c.globalAlpha=.55+.4*Math.sin(time*2+k)
    box(c,k>6?'#fff7b2':'#ffe6b1',x,y,k>6?2:1)
    if(k>8)box(c,'#fff6b8',x,y-1,1,3)
  }
  c.globalAlpha=1
  if(transition){
    screen.globalAlpha=transition>0?smooth(1-transition/fadeTicks):smooth(-transition/fadeTicks)
    box(screen,'#0b0a1a',0,0,W,H)
    screen.globalAlpha=1
  }
  if(game.mode==='vista')sunlight(1-smooth(game.titleAge/1.35))
  if(ending)epilogue(screen,time,finaleAge)
  const opacity=ending?smooth((finaleAge-ceremony.results)/.42):leaving?1-smooth((time-game.opened)/.4):
    game.mode==='play'&&game.hudStart!=null?smooth((time-game.hudStart)/.32):1
  if(game.touch)pad.style.opacity=opacity
  if(!opacity)return
  if(game.mode==='countdown'){
    box(screen,'#111329bd',0,0,W,H)
    screen.fillStyle='#ffecb4'
    screen.font='bold 72px monospace'
    screen.textAlign='center'
    screen.fillText(String(game.countdown),W/2,H/2)
    return
  }
  if(opacity<1){
    // Fade as a group so the borders don't show through the panels.
    opening.clearRect(0,0,W,H)
    renderUI(opening,game,time,buttons,hover)
    screen.globalAlpha=opacity
    screen.drawImage(opening.canvas,0,0)
    screen.globalAlpha=1
  }else renderUI(c,game,time,buttons,hover)
}
function frame(now){
  acc+=Math.min(.1,(now-last)/1000)
  last=now
  while(acc>=DT){update();acc-=DT}
  if(game.room)game.room.frame(game.p,game.mode==='pause',now)
  draw()
  requestAnimationFrame(frame)
}
if(import.meta.env.DEV){
  const preview=localPreview(location.search)
  if(preview){
    game.mode='play'
    Object.assign(game.p,preview.player)
    cam=game.p.y-START
    // Direct links bypass the menu gesture that normally starts Web Audio.
    addEventListener('pointerdown',unlock,{once:true})
    addEventListener('keydown',unlock,{once:true})
    addEventListener('keydown',e=>{
      if(admin.open||game.room||game.mode!=='play'||!game.p.assisted||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return
      if(e.code!=='PageUp'&&e.code!=='PageDown')return
      e.preventDefault()
      location.search=e.code==='PageUp'?preview.next:preview.previous
    })
  }
}
sync()
sky[1].decode().finally(()=>requestAnimationFrame(frame))
