import {drawBirds,gusts,pennant} from './weather.js'
import {newRun,step,DT,terrain,summit,START,W,H,standUp,toggleFlight} from './climb.js'
import {box,drawPlatform,seed,banner} from './stone.js'
import {knight} from './knight.js'
import {renderUI,crown} from './ui.js'
import {unlock,music,effect,audio} from './sound.js'

const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false})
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
const game={mode:'title',p:newRun(),muted:!!read('mute'),record:read('peak-v2'),touch:matchMedia('(pointer:coarse)').matches}
const keys=new Set(), particles=[]
let buttons=[], hover='',cam=0, time=0, acc=0, last=performance.now()
function clearKeys(){
  keys.clear()
  pad.querySelectorAll('button').forEach(el=>el.classList.remove('active'))
  game.p.locked=false
  game.p.charge=0
  game.p.aimTime=0
  game.p.charging=false
}
function sync(){
  clearKeys()
  hover=''
  const width=game.mode==='title'?480:W
  if(canvas.width!==width){
    canvas.width=width
    canvas.height=game.mode==='title'?270:H
  }
  buttons=[]
  actions.replaceChildren()
  pad.hidden=!(game.touch&&game.mode==='play')
  if(game.mode==='celebrate')return
  function add(id,x,y,w,h,desc){
    if(game.mode!=='title'){
      if(['sound','full','pause'].includes(id))x+=W-480
      else {x+=(W-480)/2;y+=(H-270)/2}
    }
    buttons.push({id,x,y})
    const btn=document.createElement('button')
    btn.ariaLabel=desc
    btn.title=desc
    Object.assign(btn.style,{left:x*100/canvas.width+'%',top:y*100/canvas.height+'%',width:w*100/canvas.width+'%',height:h*100/canvas.height+'%'})
    btn.onpointerenter=()=>hover=id
    btn.onpointerleave=()=>hover=''
    btn.onclick=()=>action(id)
    actions.append(btn)
  }
  if(game.mode==='title')add('play',194,99,92,25,'Jugar')
  if(game.mode==='play')add('pause',451,8,21,20,'Pausa (Esc)')
  if(['pause','win','lost'].includes(game.mode)){
    const win=game.mode!=='pause'
    add('resume',172,153,136,25,win?'Reintentar':'Seguir')
    if(!win)add('reset',172,183,136,18,'Reiniciar')
    add('menu',172,win?187:206,136,18,'Menú principal')
  }
  const right=game.mode==='play'?425:451
  add('sound',right-26,8,21,20,game.muted?'Activar sonido (M)':'Silenciar (M)')
  if(document.fullscreenEnabled)add('full',right,8,21,20,'Pantalla completa (F)')
  audio(game)
}
function action(id){
  unlock()
  if(id==='sound'){
    game.muted=!game.muted
    save('mute',+game.muted)
    const el=actions.children[buttons.findIndex(b=>b.id==='sound')]
    el.ariaLabel=el.title=game.muted?'Activar sonido (M)':'Silenciar (M)'
    el.blur()
    audio(game)
    return
  }
  if(id==='full'){
    document.activeElement?.blur()
    const promise=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
    promise?.catch(()=>{})
    return
  }
  if(id==='pause')game.mode='pause'
  else if(id==='resume'&&game.mode==='pause')game.mode='play'
  else{
    cam=0
    particles.length=0
    game.p=newRun()
    game.mode=id==='menu'?'title':'play'
    if(game.mode==='play')effect('play')
  }
  sync()
}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  if(game.mode==='celebrate')return
  const key=e.code
  if(e.target.tagName==='BUTTON'&&(key==='Enter'||key==='Space'))return
  if(['Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(key))e.preventDefault()
  if(e.repeat)return
  if(key==='F2'){
    e.preventDefault()
    if(game.mode==='title')action('play')
    if(game.mode==='play')toggleFlight(game.p)
    return
  }
  if(key==='KeyM')action('sound')
  else if(key==='KeyF')action('full')
  else if(key==='Escape'||key==='KeyP'){
    if(game.mode==='pause')action('resume')
    else if(game.mode==='play')action('pause')
  }else if(key==='Enter'||(key==='Space'&&['title','lost','win'].includes(game.mode))){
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
  if(game.mode==='play'){game.mode='pause';sync()}
}
addEventListener('blur',pause)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause()
  audio(game)
})
function event(id){
  const {p}=game
  effect(id)
  if(!p.assisted&&p.peak>game.record){game.record=p.peak;save('peak-v2',p.peak)}
  if(p.lost){
    game.mode='lost'
    sync()
    return
  }
  if(p.won){
    game.mode='celebrate'
    game.arrival=time
    p.impact=0
    sync()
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
  if(id==='ceiling'||id==='ricochet'||id==='bird'){
    const side=id==='ricochet'||id==='bird'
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
  if(game.mode==='pause')return
  time+=DT
  if(game.mode==='celebrate'){
    cam+=(summit.y-START-cam)*DT*6
    if(time-game.arrival>2.25){
      game.mode='win'
      sync()
    }
    return
  }
  if(game.mode!=='play')return
  const held=(a,b)=>Number(keys.has(a)||keys.has(b))
  const dir=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
  const p=game.p
  const vertical=held('KeyS','ArrowDown')-held('KeyW','ArrowUp')
  step(p,dir,keys.has('Space'),event,vertical)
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
  music(game)
}
const random=seed(87)
const dust=Array.from({length:42},()=>[random(480),random(270),random(8)+2])
function background(){
  const alt=Math.max(0,-cam)
  const {width,height}=canvas
  c.imageSmoothingEnabled=true
  c.imageSmoothingQuality='medium'
  for(let i=0;i<3;i++){
    const a=i===0?1:Math.min(1,Math.max(0,(alt-(i===1?935:2380))/160))
    if(!a||!sky[i].naturalWidth)continue
    c.globalAlpha=a
    const dy=Math.round(5*Math.sin(alt/120))
    c.drawImage(sky[i],-5,dy-5,width+10,height+10)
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
function draw(){
  background()
  const title=game.mode==='title'
  c.save()
  const shock=game.p.down?Math.max(0,game.p.impact-.10):0
  const shake=Math.round(shock*16*Math.sin(shock*113))
  c.translate(0,title?208-START:shake-Math.round(cam))
  if(!title)gusts(c,cam,game.p.elapsed)
  for(const s of layers){
    if(s.y-cam>450||s.y-cam< -210)continue
    if(title&&s.id>2)continue
    if(s.id===37||s.id===39||s.id===42||s.id===46)pennant(c,s.x+5,s.y,time)
    if(s.id===0||(s.type==='tower'&&s.w>=50&&s.id>1&&s.id!==37)){
      banner(c,s.x+(s.id===0?56:Math.floor(s.w*.66)),s.y,time)
    }
    if(s===summit&&!game.p.won)crown(c,s.x+s.w/2,s.y-25+Math.round(Math.sin(time*3)*2))
    drawPlatform(c,s,game.p)
  }
  if(!title)drawBirds(c,cam,game.p.elapsed)
  if(!game.p.lost)knight(c,game.p,time)
  if(game.p.won){
    const age=time-game.arrival
    const {x,y}=game.p
    const progress=Math.min(1,age*1.5)
    crown(c,x+(1-progress)*(summit.x+summit.w/2-x),y-25-16*progress-36*Math.sin(progress*Math.PI))
    for(let i=0;i<60;i++){
      const a=i*2.4,r=(18+i%11)*age*2.2
      box(c,i%2?'#ffcd49':'#fffbc1',x+Math.cos(a)*r,y-38+Math.sin(a)*r+age*age*10,2,2)
    }
  }
  for(const q of particles){
    if(q.dust){
      const size=Math.ceil(q.life*12)
      box(c,'#d4ad8ddd',q.x,q.y,size+1,size)
      box(c,'#ffecb7',q.x,q.y,size,1)
    }else box(c,'#ffeeb8',q.x,q.y,q.life>.16?2:1,1)
  }
  c.restore()
  for(const [u,v,k] of dust){
    const x=(u*canvas.width/480+canvas.width-(time*k)%canvas.width)%canvas.width,y=(v*canvas.height/270+Math.sin(time+u)*4+canvas.height-cam*.7)%canvas.height
    c.globalAlpha=.55+.4*Math.sin(time*2+k)
    box(c,k>6?'#fff7b2':'#ffe6b1',x,y,k>6?2:1)
    if(k>8)box(c,'#fff6b8',x,y-1,1,3)
  }
  c.globalAlpha=1
  renderUI(c,game,time,buttons,hover)
}
function frame(now){
  acc+=Math.min(.1,(now-last)/1000)
  last=now
  while(acc>=DT){update();acc-=DT}
  draw()
  requestAnimationFrame(frame)
}
sync()
sky[0].decode().finally(()=>requestAnimationFrame(frame))
