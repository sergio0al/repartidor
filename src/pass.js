import {oak} from './oak.js'
import {garden} from './masonry.js'
import {stairs,riseTime,guide,oakX,meetingX} from './prologue.js'
import {box,sprite,banner,ruin,suspension,reboundGems} from './stone.js'
import {solid} from './shape.js'
import {bird} from './homecoming.js'
import {knight,wakeKnight} from './knight.js'

const [camp,first,landing,bridge,exit]=stairs
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const cache=document.createElement('canvas').getContext('2d')
cache.canvas.width=exit.end
cache.canvas.height=600

// Use the very same silhouettes, ivy and inlaid stones as the ascent.
function ledge(s,type,id,details={}){
  return ruin(solid({...s,w:s.end-s.x,type,id,...details}))
}
const campArt=ledge(camp,'gate',0)
const towerArt=ledge(first,'tower',1)
const bell={x:landing.x-38,y:landing.y-124,face:landing.x,w:38,type:'buttress',dir:-1,id:11}
const bellArt=ruin(solid(bell))
const bridgeArt=ledge(bridge,'bridge',3)
cache.drawImage(campArt,camp.x-20,camp.y-40)
cache.drawImage(towerArt,first.x-20,first.y-40)
cache.drawImage(ledge(landing,'tower',11,{join:-1}),landing.x-20,landing.y-40)
garden(cache,exit)

function fire(c,t,heat){
  const x=112,y=camp.y-4
  c.globalAlpha=heat
  const glow=c.createRadialGradient(x,y-4,0,x,y-4,24+2*Math.sin(t*7))
  glow.addColorStop(0,'#ffb347a0')
  glow.addColorStop(1,'#ff642000')
  box(c,glow,x-28,y-32,56,56)
  for(const [offset,height] of [[-4,9],[3,12],[0,16]]){
    const phase=t*9+offset
    const h=Math.round(heat*(height+2*Math.sin(phase)))
    for(let i=0;i<h;i++){
      const u=x+offset+Math.round(i/h*3*Math.sin(phase-i*.38))
      const w=Math.round(4*(1-i/h))
      box(c,'#d93223',u-w,y-i,2*w+1)
      if(w>0)box(c,'#ff922f',u-w+1,y-i,2*w-1)
      if(w>1)box(c,'#ffec68',u-w+2,y-i,2*w-3)
    }
  }
  for(let i=0;i<5;i++){
    const a=(t*.9+i/5)%1
    box(c,i%2?'#ff6439':'#ffdf67',x+Math.sin(7*a+i)*5+a*6,y-9-17*a,1,2)
  }
  c.globalAlpha=1
  sprite(c,x-12,y-2,[
    '....###...........###....','...#lhh###.....###hlh#...',
    '...#dhhhhm#####mhhmmd#...','.###ddmmhhhhhmmmmd###...',
    '#ssb##ddmmmhmmmdd#assb#..','#abbb#ssb#########bbbb###',
    '.####abbb#..#ssb#.####bs#','.....####...#abb#.....##.'
  ],{'#':'#17172e',l:'#ffc462',h:'#cb6439',m:'#703543',d:'#372138',a:'#ffcc8d',s:'#947182',b:'#514964'})
}

function morning(c,state,t){
  banner(c,51,camp.y,t)
  fire(c,t,state.phase==='rise'?1-smooth((state.age-.25)/.8):0)
  if(state.phase!=='rise')return
  // The swallow waits by the fire, then flies out over the first gap.
  const u=smooth((state.age-.25)/1.35)
  const x=136+u*216,y=camp.y-7-270*u-22*Math.sin(Math.PI*u)
  bird(c,x,y,u?t*29:t*3,0,u>0,u===0)
}

function belfry(c,state,t){
  const rise=smooth(state.tower)
  if(!rise)return
  const drop=Math.round(118*(1-smooth(state.open)))
  c.save()
  c.globalAlpha=rise
  c.translate(0,Math.round((1-rise)*124))
  c.drawImage(bellArt,bell.x-20,bell.y-40)
  suspension(c,bell,t,bridge,bridge.y-drop+6-(bell.y+64))
  reboundGems(c,bell,state.hit&&state.open<.85)
  c.drawImage(bridgeArt,bridge.x-20,bridge.y-drop-40)
  c.restore()
  if(state.hit&&state.open<1){
    const pulse=state.open
    for(let j=0;j<14;j++){
      const angle=(j-7)*.21
      box(c,'#ffeb83',bell.face+Math.cos(angle)*pulse*26,state.p.y-16+Math.sin(angle)*pulse*26,2,2)
    }
  }
}

// On the way home, the villagers cross the gate at the foot of the pass.
export function openPass(c,t,sky){
  if(sky.naturalWidth)c.drawImage(sky,0,0,220,124)
  banner(c,43,100,t)
  c.drawImage(campArt,-20,60)
  c.drawImage(towerArt,133,30)
}

// The same ink and three cold highlights as the knight's armour, with warmer
// half-tones for skin, the torn hood and the leather pack.
const sageColors={
  '#':'#15132c',s:'#393755',b:'#586089',l:'#93aaca',a:'#cde3ed',w:'#ffffeb',
  p:'#ffdeb0',f:'#f4ac74',r:'#bd6650',d:'#572e41',m:'#92513d',h:'#cf8050',
  g:'#ec983c',y:'#ffdb65',v:'#203149',o:'#365269',u:'#5e8885',e:'#96b49c'
}
const mantle=[
  '.......########......',
  '.....##hhhhhmmm##....',
  '....#hhmmmddmmmhm#...',
  '...#hmmd####ddmmhm#..',
  '..#hmm##eeuu##ddmm#..',
  '..#md#eeuuuooo##dm#..',
  '.#md#euuooooovu#dd#..',
  '.#dd#uoovvvvvvuo###..',
  '.#d#ooovv#vvovvoo#...',
  '..##oovv##vvoovvu#...',
  '...##vv##vvoouvvoo#..',
  '...#v##uvvoouuvvoo#..',
  '..#ovvooovoouoovvo#..',
  '..#uovuoovoooodddv#..',
  '..#oovuoovooodhhmd#..',
  '.#uovvoovvoovdmmhdv#.',
  '.#oovvoovvovvddmdvv#.',
  '.#ovvvoovvvovvvdvvv#.',
  '#vv#vvovv#vovv#v#vvv#',
  '###.##vv#.####.#.##v#',
  '......##...........##'
]
const oldFace=[
  '.....#######.....',
  '...##wwwwwaa##...',
  '..#wwaaallwaaw#..',
  '.#waappppfflaaw#.',
  '.#apppfffffrlaa#.',
  '.#pffrrffrrrall#.',
  '.#wwwwaaf#ffraw#.',
  '#waaaaall#rf#al#.',
  '.###s###frff#ll#.',
  '.#f##fffr#rr#lb#.',
  '#pffrrr#wwaall#..',
  '#fffr#wwwaallb#..',
  '.###wwwwaallb#...',
  '..#aaal##llb#....',
  '.#awwwaalllb#....',
  '.#wwwaaalbb#.....',
  '#awwallaalb#.....',
  '#aallllbb#.......',
  '.#llb#lb#........',
  '.#lb#.##.........',
  '..##.............'
]
const oldBoot=['..#######','..#mdssb#','..#hmmdd#','.##rddmd#','#hmmdddd#','#########']
const sleeve=[
  '..........####...',
  '...####.##eeuu#..',
  '.##yay###uuuuoo#.',
  '#ppfry#huoouoov#.',
  '#fffrg#mooooovv#.',
  '.#rr#d#mvvvvvv#..',
  '..#####d#vvv##...',
  '.......#####.....'
]
function sage(c,t,state){
  const standing=smooth(state.standing),sit=1-standing
  const push=Math.sin(standing*Math.PI)
  const x=oakX-34+Math.round(sit*12-push*4),y=exit.y
  const bob=Math.round(.63*Math.sin(t*2.7))
  const talking=state.phase==='talk'
  const nod=talking?Math.round(.7*Math.sin(t*5)):0
  const bend=Math.round(6*sit+3*push)
  const draw=(u,v,rows)=>sprite(c,x+u,y+v,rows,sageColors)
  box(c,'#17102499',x-17-10*sit,y,32,2)
  for(const side of [-1,1]){
    const foot=Math.round(side*7-5-sit*(side===1?17:11)+push*4)
    for(let j=0;j<10;j++){
      const u=foot+4+Math.round((side*4-foot-4)*j/10)
      const v=-4-Math.round(Math.sin(j*.27)*6)
      box(c,sageColors['#'],x+u-3,y+v,7,5)
      box(c,sageColors.o,x+u-2,y+v+1,5,3)
    }
    draw(foot,-6,oldBoot)
  }
  draw(-10,-25+bob+bend,mantle.slice(0,21-bend))
  draw(2,-26+bob+bend,[
    '.######..','#hhhhmm#.', '#mdddmhm#','#hmmmmdd#','#hhgygmm#','#dmgggmd#','#dmmdmmd#','#dmmmmmd#','.#######.'
  ])
  draw(-13,-21+bob+bend,['.##.........##..','#hm#########hm#.','#ghhhmmmmmmhmd#.','.##hhhghhhmmd#..','...###yyg###....','.....#mg#.......'])
  // The tip of the stick stays planted while he shifts his weight over it.
  const grip=x-17-Math.round(sit*3)
  for(let i=0;i<25;i++){
    const u=grip+Math.round((oakX-54-grip)*i/24)+(i>12&&i<17?1:0)
    box(c,'#15132c',u-1,y-24+i,3)
    box(c,i%5?'#92513d':'#cf8050',u,y-24+i)
  }
  draw(grip-x-4,-25,['..#####','.#hghhm#', '#hmddmd#','#md###d#','.##..##.'])
  draw(grip-x-3,-17+Math.round(bend*.55),sleeve)
  const head=-35+bob+nod+bend+Math.round(2*sit)
  const lean=Math.round(2*sit-2*push)
  draw(-16+lean,head,oldFace)
  if(t%3.8<.16)box(c,sageColors.f,x-13+lean,y+head+9,3)
  if(talking&&Math.sin(t*19)>.12)box(c,sageColors['#'],x-9,y+head+14,2)
}
const world=document.createElement('canvas').getContext('2d')
world.canvas.width=cache.canvas.width
world.canvas.height=cache.canvas.height

// Point at the take-off edge if the next tower is still out of reach.
// The bell itself is the target until the hanging bridge drops.
function jumpHint(c,state,t){
  const {p,index}=state
  const bounce=index===2
  const path=guide(state)
  const color=bounce?'#9cf6ff':'#ffe99a'
  if(p.charging){
    for(let i=1;i<path.points.length;i+=2){
      const [x,y]=path.points[i]
      box(c,'#211934a0',x,y+1,2,2)
      box(c,color,x,y,2,2)
    }
  }
  const x=bounce?bell.face+10:path.success?path.x:stairs[index].end-8
  const y=bounce?bell.y+76:(path.success?path.y:stairs[index].y)-10
  c.save()
  c.translate(Math.round(x),y)
  if(bounce)c.rotate(Math.PI/2)
  const bob=Math.round(Math.sin(t*3))
  for(let i=-3;i<=3;i++){
    box(c,'#231834',i,bob-1-Math.abs(i),1,4)
    box(c,color,i,bob-Math.abs(i),1,2)
  }
  c.restore()
}

export function passView(c,state,t){
  const {p,age,phase,index}=state
  const stand=phase==='rise'?smooth((age-.32)/(riseTime-.32)):1
  const near=phase==='meet'?smooth((p.x-meetingX+126)/108):
    phase==='leave'?1-smooth(age/1.1):phase==='talk'||phase==='sit'?1:0
  const approach=smooth((p.x-480)/205)
  const width=Math.round(312+256*stand-128*approach-72*near)
  const height=Math.round(width*9/16)
  const x=Math.round(stand*Math.max(0,p.x-width*.3)-near*46)
  const y=Math.round(state.ground-height*(.75-.01*stand-.15*near))
  world.clearRect(0,0,world.canvas.width,world.canvas.height)
  world.drawImage(cache.canvas,0,0)
  if(x<camp.end||phase==='rise')morning(world,state,t)
  if(x<bridge.end)belfry(world,state,t)
  if(x+width>630){
    for(const u of [762,1340])banner(world,u,exit.y-28,t)
    for(const u of [808,934,1182,1291]){
      const a=t*2+u
      const bx=u+Math.sin(a)*13,by=exit.y-19+Math.cos(a*1.6)*6
      const wing=1+Math.round(1.5+1.5*Math.sin(a*8))
      box(world,'#55253d',bx-wing,by-1,2*wing+1,3)
      for(const d of [-1,1]){
        box(world,'#ff923f',bx+d*wing-1,by-3,3,3)
        box(world,'#fff5ad',bx+d*wing,by-3,2,2)
      }
    }
  }
  if(x+width>oakX-112){
    oak(world,t,oakX,exit.y)
    sage(world,t,state)
  }
  if(phase==='rise')wakeKnight(world,p,t,age/riseTime)
  else knight(world,p,t)
  if(phase==='climb'&&p.on)jumpHint(world,state,t)
  c.imageSmoothingEnabled=false
  c.drawImage(world.canvas,x,y,width,height,0,0,c.canvas.width,c.canvas.height)
}
