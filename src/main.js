import {newPrologue,advance,progress,lines,vistaX} from './prologue.js'
import {homecoming,returnCamera} from './homecoming.js'
import {newTrack,recordInput,newGhost,advanceGhost,finishRun,loadBest} from './ghost.js'
import {demoTrack} from './ghost-demo.js'
import {passView} from './pass.js'
import {companions,nightLights} from './secrets.js'
import {drawBirds,gusts,pennant} from './weather.js'
import {newRun,discover,step,DT,terrain,summit,START,W,H,standUp,toggleFlight,teleport,flags,pennants,BREAK_TIME,REBUILD_TIME} from './climb.js'
import {setupAdmin} from './admin.js'
import {box,drawPlatform,seed,banner} from './stone.js'
import {finaleDuration,cues,summitView,floatingCrown} from './finale.js'
import {knight,openingKnight,coronation} from './knight.js'
import {drawGhost} from './shadow.js'
import {renderUI,crown,pauseItems,playButton,backButton,titleDelay,winOffset,dialogueBox} from './ui.js'
import {menuLayout,moveSelection,menuFrame} from './menu.js'
import {createLobby} from './lobby.js'
import {balcony,twilight} from './balcony.js'
import {unlock,music,effect,audio} from './sound.js'

const canvas=document.querySelector('canvas'), screen=canvas.getContext('2d',{alpha:false})
const opening=document.createElement('canvas').getContext('2d')
opening.canvas.width=W
opening.canvas.height=H
const entrySky=document.createElement('canvas').getContext('2d')
entrySky.canvas.className='entry-sky'
entrySky.canvas.setAttribute('aria-hidden','true')
function smooth(t){
  const u=Math.max(0,Math.min(1,t))
  return u*u*(3-2*u)
}
const actions=document.querySelector('#actions'), pad=document.querySelector('#touch')
const layers=[...terrain].reverse()
const slabs=terrain.filter(s=>s.type==='crack')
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
const game={mode:'home',waiting:0,story:null,p:newRun(),muted:!!read('mute'),record:read('peak-v2'),touch:matchMedia('(pointer:coarse)').matches}
game.best=loadBest()
game.track=newTrack()
// Autoplay can be suspended until the first gesture. Keep that separate
// from the player's saved mute preference.
const soundtrack=unlock(false)
function refreshSound(){
  game.listen=game.mode==='camp'&&game.muted||
    game.mode==='home'&&!game.muted&&soundtrack?.state==='suspended'
  const el=actions.children[buttons.findIndex(b=>b.id==='sound')]
  if(el)el.ariaLabel=el.title=soundLabel()
}
soundtrack?.addEventListener('statechange',refreshSound)
canvas.addEventListener('click',()=>{
  if(game.mode==='home'&&!game.muted)unlock()
})

const INTRO_TIME=2.3
const keys=new Set(), particles=[]
let transition=null
let buttons=[], hover='',cam=0, time=0, acc=0, last=performance.now()
const lobby=createLobby(room=>{
  game.room=room
  game.goAt=room.goAt
  game.countdown=3
  action('online')
},message=>{
  game.room=null
  game.notice={message,until:time+5}
})
function leaveRoom(){
  game.room?.close()
  game.room=null
  game.notice=null
}
addEventListener('pagehide',()=>{
  if(lobby.open)lobby.exit()
  leaveRoom()
})
function clearKeys(){
  keys.clear()
  pad.querySelectorAll('button').forEach(el=>el.classList.remove('active'))
  if(game.story)Object.assign(game.story.p,{locked:false,charge:0,charging:false,aimTime:0})
  game.p.locked=false
  game.p.charge=0
  game.p.aimTime=0
  game.p.charging=false
}
function soundLabel(){
  if(game.listen)return 'Escuchar música (M)'
  return game.muted?'Activar sonido (M)':'Silenciar (M)'
}
function sync(keepKeys=false){
  if(!keepKeys)clearKeys()
  const cover=game.mode==='home'||game.mode==='exit'
  game.menu=cover?menuLayout(innerWidth,innerHeight,game.mode==='exit',!!game.best):null
  game.items=game.menu?.items??(game.mode==='pause'?pauseItems:null)
  const {width=W,height=H,portrait=false}=game.menu??{}
  canvas.parentElement.classList.toggle('portrait-menu',portrait)
  if(canvas.width!==width)canvas.width=width
  if(canvas.height!==height)canvas.height=height
  const items=game.items
  // During the pullback the controls fade with the logo but no longer accept clicks.
  if(game.mode!=='intro'){
    hover=''
    buttons=[]
  }
  actions.replaceChildren()
  pad.hidden=!(game.touch&&game.mode==='play'&&(!game.story||game.story.phase==='climb'))
  audio(game)
  refreshSound()
  if(game.mode==='camp'){
    const wake=document.createElement('button')
    wake.ariaLabel='Despertar al caballero'
    wake.style.inset='0'
    wake.onclick=()=>action('wake')
    buttons.push({id:'wake'})
    actions.append(wake)
    add('sound',451,8,21,20,soundLabel())
    return
  }
  if(['celebrate','intro','vista','countdown'].includes(game.mode))return
  function add(id,x,y,w,h,desc,locked=false){
    if(['sound','full','pause'].includes(id))x+=canvas.width-480
    else if(id!=='next'&&!game.menu){
      x+=(W-480)/2+(game.mode==='win'?winOffset:0)
      y+=(H-270)/2
    }
    buttons.push({id,x,y})
    const btn=document.createElement('button')
    btn.ariaLabel=desc
    btn.disabled=locked
    if(id!=='next')btn.title=locked?desc+(id==='ghost'?' · Llega a la cima sin ayudas':' · Próximamente'):desc
    Object.assign(btn.style,{left:x*100/canvas.width+'%',top:y*100/canvas.height+'%',width:w*100/canvas.width+'%',height:h*100/canvas.height+'%'})
    btn.onpointerenter=btn.onfocus=()=>{
      if(locked)return
      hover=id
      if(items?.some(item=>item.id===id))game.selection=id
    }
    btn.onpointerleave=()=>hover=''
    btn.onclick=()=>action(id)
    actions.append(btn)
  }
  if(game.mode==='title'){
    add('play',...playButton,'Jugar')
    if(game.ghost)add('menu',...backButton,'Volver al menú')
  }
  if(game.mode==='play'&&game.story?.phase==='talk'){
    add('next',...dialogueBox,lines[game.story.page].join(' ')+' Continuar')
  }
  if(game.mode==='play')add('pause',451,8,21,20,'Pausa (Esc)')
  if(items){
    game.selection=items[0].id
    for(const item of items)add(item.id,item.x,item.top,item.w,item.h,item.text,item.locked)
    if(game.mode==='exit')return
  }else if(game.mode==='win'){
    add('resume',172,153,136,25,'Repetir')
    add('menu',172,187,136,18,'Menú principal')
  }
  const right=game.mode==='play'?425:451
  add('sound',right-26,8,21,20,soundLabel())
  if(document.fullscreenEnabled)add('full',right,8,21,20,'Pantalla completa (F)')
}
addEventListener('resize',()=>{
  if(!game.menu)return
  const selected=game.selection
  sync()
  game.selection=selected
})
function resetRun(opponent=null){
  cam=0
  particles.length=0
  game.p=newRun()
  game.track=newTrack()
  game.ghost=opponent?newGhost(opponent):null
  game.demo=opponent===demoTrack
  game.p.assisted=game.demo
  game.newBest=game.unlocked=false
  game.hudStart=null
}
function action(id){
  if(transition&&id!=='sound')return
  if(game.items?.some(item=>item.id===id&&item.locked))return
  const listen=game.listen
  unlock()
  if(id==='room'){
    lobby.openRoom()
    return
  }
  if(id==='next'){
    advance(game.story)
    sync()
    return
  }
  if(id==='sound'){
    game.muted=!listen&&!game.muted
    save('mute',+game.muted)
    refreshSound()
    document.activeElement?.blur()
    audio(game)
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
  if(id==='start'||id==='menu'||id==='ghost'||id==='ghostDemo'||id==='online'){
    if(id==='ghost'&&!game.best)return
    if(id==='menu')leaveRoom()
    const opponent=id==='ghostDemo'?demoTrack:id==='ghost'?game.best:null
    const target=id==='online'?'countdown':id==='start'?'camp':opponent?'title':'home'
    transition={age:0,target,opponent}
    actions.inert=true
    entrySky.canvas.style.opacity=0
    // Cover the pause panel too. It has its own canvas above the world.
    canvas.parentElement.append(entrySky.canvas)
    if(id!=='menu')effect('play')
    return
  }else if(id==='wake'){
    game.mode='play'
    effect('rise')
  }else if(id==='play'){
    game.mode='intro'
    game.opened=time
    effect('play')
  }else if(id==='pause')game.mode='pause'
  else if(id==='resume'&&game.mode==='pause')game.mode='play'
  else if(id==='reset'||id==='resume'){
    resetRun(game.demo?demoTrack:game.ghost?game.best:null)
    if(game.story)game.story=newPrologue()
    game.mode='play'
    effect(game.story?'rise':'play')
  }
  sync()
}
const admin=setupAdmin(({fly,destination,ghostDemo})=>{
  if(ghostDemo)return action('ghostDemo')
  unlock()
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
  if(transition){
    if(e.code==='KeyM'&&!e.repeat)action('sound')
    return
  }
  if(e.code==='F2'){
    e.preventDefault()
    if(!e.repeat&&!game.room)admin.toggle()
    return
  }
  if(admin.open)return
  const key=e.code
  if(game.mode==='title'&&game.ghost&&key==='Escape'){
    action('menu')
    return
  }
  if(game.mode==='home'&&!game.muted&&!['KeyM','Enter','Space'].includes(key))unlock()
  if(game.mode==='celebrate'||game.mode==='vista'){
    if(key==='KeyM'&&!e.repeat)action('sound')
    return
  }
  if(game.mode==='camp'){
    if(e.repeat||['Tab','Shift','CapsLock','Escape'].includes(e.key))return
    if(e.target.tagName==='BUTTON'&&(key==='Enter'||key==='Space'))return
    e.preventDefault()
    action(key==='KeyM'?'sound':'wake')
    return
  }
  const items=game.items
  if(items&&['ArrowUp','ArrowDown','KeyW','KeyS'].includes(key)){
    e.preventDefault()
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
  if(items&&(key==='Enter'||key==='Space')){
    // Opening the dialog moves focus. Don't also click its first button.
    e.preventDefault()
    action(game.selection)
  }else if(game.mode==='exit'){
    if(key==='Escape')action('menu')
  }else if(key==='KeyM')action('sound')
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
  else if(id!=='break')effect(id==='victory'?'arrival':id)
  if(!p.assisted&&p.peak>game.record){game.record=p.peak;save('peak-v2',p.peak)}
  if(id==='respawn'){
    if(!p.assisted)game.track.falls.push(p.rescue)
    clearKeys()
    cam=0
    particles.length=0
    return
  }
  if(id==='victory'){
    const previous=game.best
    game.best=finishRun(p,game.track,previous)
    game.newBest=game.best===game.track
    game.unlocked=game.newBest&&!previous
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
  if(admin.open)return
  const frozen=game.mode==='pause'||game.mode==='exit'
  if(frozen&&!transition)return
  if(!frozen)time+=DT
  music(game)
  if(transition){
    transition.age+=DT
    const {switched,done}=menuFrame(transition.age,transition.target==='home')
    if(switched&&!transition.applied){
      transition.applied=true
      game.mode=transition.target
      resetRun(transition.opponent)
      if(game.mode==='title')game.titleAge=titleDelay+1
      game.story=game.mode==='camp'?newPrologue():null
      game.waiting=0
      sync()
    }
    if(done){
      transition=null
      entrySky.canvas.remove()
      actions.inert=false
    }
    return
  }
  if(game.mode==='countdown'){
    const remaining=Math.min(3,Math.ceil((game.goAt-performance.now())/1000))
    if(remaining<=0){
      game.mode='play'
      effect('play')
      sync()
    }else if(remaining!==game.countdown){
      game.countdown=remaining
      effect('land')
    }
    return
  }
  if(game.mode==='camp'){game.waiting+=DT;return}
  if(game.mode==='vista'||game.mode==='title'){
    const before=game.titleAge
    game.titleAge+=DT
    if(before<2.86&&game.titleAge>=2.86)effect('crest')
    if(game.mode==='vista'&&game.titleAge>=titleDelay){
      game.mode='title'
      sync()
    }
    return
  }
  if(game.mode==='intro'){
    if(time-game.opened>=INTRO_TIME){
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
    if(age>=finaleDuration){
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
        effect('vista')
      }
      sync(phase==='rise')
    }
    return
  }
  const p=game.p
  const vertical=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
  if(!p.assisted)recordInput(game.track,p,dir,keys.has('Space'))
  if(game.ghost)advanceGhost(game.ghost)
  const before=p.elapsed
  step(p,dir,keys.has('Space'),event,vertical)
  // The slab can break behind the player after a successful jump.
  for(const s of slabs){
    if(s.y<cam||s.y>cam+H||p.cracks[s.id]===undefined)continue
    const broken=p.cracks[s.id]+BREAK_TIME
    const solid=broken+REBUILD_TIME
    if(before<broken&&p.elapsed>=broken)effect('break')
    if(before<solid&&p.elapsed>=solid)effect('rebuild')
  }
  discover(p,DT,effect)
  // Hold the view during takeoff, then follow without jerking at the apex.
  const target=p.flying?p.y-H*.58:p.on?p.y-START:Math.min(p.y-205,Math.max(cam,p.y-266))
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
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='medium'
  for(let i=0;i<3;i++){
    const a=i===0?1:Math.min(1,Math.max(0,(alt-(i===1?935:2380))/160))
    if(!a||!sky[i].naturalWidth)continue
    c.globalAlpha=a
    const dy=Math.round(5*Math.sin(alt/120))
    // Let the ridge drift behind the ramparts as the camera travels east.
    const pan=game.story?Math.round(104*smooth((game.story.p.x-100)/1100)):0
    c.drawImage(sky[i],-5-pan,dy-5-Math.round(pan*.37),width+10+pan,height+10+Math.round(pan*9/16))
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
const spawnX=game.p.x
function drawRival(c,p){
  if(p.y<cam-20||p.y>cam+H+60)return
  if(p.respawning>0)return homecoming(c,p,time)
  // Separate the two silhouettes at the common spawn, never the hitboxes.
  const distance=Math.hypot(p.x-spawnX,p.y-START,game.p.x-spawnX,game.p.y-START)
  const x=p.x-24*Math.max(0,1-distance/48)
  knight(c,{...p,x},time)
  for(let i=0;i<4;i++)box(c,'#181940',x-4+i,p.y-50+i,9-2*i,3)
  for(let i=0;i<4;i++)box(c,'#79f8ff',x-3+i,p.y-49+i,7-2*i)
}
function draw(){
  if(game.menu){
    balcony(screen,game.p,time,sky[1])
    if(lobby.open)lobby.draw(time)
    else if(transition?.target!=='countdown')renderUI(screen,game,time,buttons,hover)
    return
  }
  background(screen)
  if(game.story){
    passView(screen,game.story,time)
    renderUI(screen,game,time,buttons,hover)
    if(game.mode==='play'&&game.story.phase==='leave'){
      sunlight(smooth(1-(vistaX-game.story.p.x)/75))
    }
    return
  }
  const leaving=game.mode==='intro'
  const intro=leaving||game.mode==='vista'||game.mode==='title'
  const progress=leaving?(time-game.opened)/INTRO_TIME:0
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
  c.translate(camera?.pan??0,shake-Math.round(cam))
  gusts(c,cam,game.p.elapsed)
  nightLights(c,cam,game.p.elapsed+finaleAge)
  for(const s of layers){
    if(s.y-cam>450||s.y+s.depth<cam-44)continue
    c.globalAlpha=game.mode==='vista'&&s.id>2?smooth(game.titleAge/1.1):1
    if(pennants.has(s.id))pennant(c,s.x+5,s.y,time)
    else if(s.id!==0&&flags.includes(s))banner(c,s.x+Math.floor(s.w*.66),s.y,time)
    if(s===summit&&!game.p.won)crown(c,s.x+s.w/2,s.y+floatingCrown(time),(time%3)/.64)
    drawPlatform(c,s,game.p)
  }
  drawBirds(c,cam,game.p.elapsed)
  c.globalAlpha=1
  if(game.ghost&&!intro&&!ending)drawGhost(c,game.ghost.p,cam)
  if(game.room&&!ending)drawRival(c,game.room.rival)
  if(intro)openingKnight(c,game.p,time,smooth((progress-.16)/.84))
  else if(returning)homecoming(c,game.p,time)
  else if(ending)coronation(c,game.p,time,finaleAge,summit.x+summit.w/2,crown)
  else knight(c,game.p,time)
  if(!ending)companions(c,game.p)
  for(const q of particles){
    if(q.dust){
      const size=Math.ceil(q.life*12)
      box(c,'#d4ad8ddd',q.x,q.y,size+1,size)
      box(c,'#ffecb7',q.x,q.y,size,1)
    }else box(c,'#ffeeb8',q.x,q.y,q.life>.16?2:1,1)
  }
  c.restore()
  if(intro){
    const pullback=smooth(progress)
    const extra=game.mode==='vista' ? .16*(1-smooth((game.titleAge-.7)/2.26)):0
    const zoom=1+(W/480-1)*(1-pullback)+extra
    const y=Math.round((208*H/270-START)*(1-pullback)+START*(1-zoom))
    screen.drawImage(c.canvas,-Math.round(extra*game.p.x),y,Math.round(W*zoom),Math.round(H*zoom))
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
  if(game.mode==='vista')sunlight(1-smooth(game.titleAge/1.35))
  const opacity=ending?smooth((finaleAge-finaleDuration)/.42):leaving?1-smooth((time-game.opened)/.4):
    game.mode==='play'&&game.hudStart!=null?smooth((time-game.hudStart)/.32):1
  if(game.touch)pad.style.opacity=opacity
  if(!opacity)return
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
  if(game.room&&!transition)game.room.frame(game.p,game.mode==='pause',now)
  draw()
  if(transition){
    const {opacity,skyAge}=menuFrame(transition.age,transition.target==='home')
    twilight(entrySky,time,skyAge)
    entrySky.canvas.style.opacity=opacity
  }
  requestAnimationFrame(frame)
}
sync()
sky[1].decode().finally(()=>requestAnimationFrame(frame))
