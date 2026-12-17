import {oak} from './oak.js'
import {boulder,perchHeight} from './camp.js'
import {garden} from './masonry.js'
import {stairs,riseTime,guide,oakX,meetingX,restX,flightTime,standTime} from './prologue.js'
import {box,sprite,banner,ruin,suspension,reboundGems} from './stone.js'
import {solid} from './shape.js'
import {bird} from './homecoming.js'
import {knight,wakeKnight} from './knight.js'

const [camp,first,landing,bridge,exit]=stairs
// Extend the view behind the starting ledge without moving any of the jumps.
const campMargin=124
const perchX=restX-30
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const cache=document.createElement('canvas').getContext('2d')
cache.canvas.width=exit.end+campMargin
cache.canvas.height=600
cache.translate(campMargin,0)

// Use the very same silhouettes, ivy and inlaid stones as the ascent.
function ledge(s,type,id,details={}){
  return ruin(solid({...s,w:s.end-s.x,type,id,...details}))
}
const towerArt=ledge(first,'tower',1)
const bell={x:landing.x-38,y:landing.y-124,face:landing.x,w:38,type:'buttress',dir:-1,id:11}
const bellArt=ruin(solid(bell))
const bridgeArt=ledge(bridge,'bridge',3)
boulder(cache,perchX,camp.y)
cache.drawImage(ledge({...camp,x:-campMargin},'gate',0),-campMargin-20,camp.y-40)
cache.drawImage(towerArt,first.x-20,first.y-40)
cache.drawImage(ledge(landing,'tower',11,{join:-1}),landing.x-20,landing.y-40)
garden(cache,exit)

function morning(c,state,t){
  // Startle at the first movement of the helmet, then beat up over the pass.
  const flight=state.age-flightTime
  const y=camp.y-perchHeight-7
  if(flight<0){
    const flinch=smooth(1+flight/.12)
    bird(c,perchX-3*flinch,y+flinch,t*3,0,true,true)
    return
  }
  const lift=1-Math.max(0,1-flight/.33)**2
  const x=perchX-3+176*flight+6*lift
  const height=41*lift+flight*(18+22*flight)
  const glide=smooth((flight-.55)/.3)*(1-smooth((flight-1.08)/.25))
  bird(c,x,y-height,flight*38-1.5,glide,true)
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
  const nod=state.mouth===2?1:0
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
  if(state.mouth)box(c,sageColors['#'],x-10,y+head+14,3,state.mouth+1)
}
const world=document.createElement('canvas').getContext('2d')
world.canvas.width=cache.canvas.width
world.canvas.height=cache.canvas.height
world.translate(campMargin,0)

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
  const stand=phase==='rise'?smooth((age-.72)/(riseTime-.72)):1
  const pan=phase==='rise'?smooth((age-standTime)/(riseTime-standTime)):1
  const near=phase==='meet'?smooth((p.x-meetingX+126)/108):
    phase==='leave'?1-smooth(age/1.1):phase==='talk'||phase==='sit'?1:0
  const approach=smooth((p.x-480)/205)
  const width=Math.round(312+256*stand-128*approach-72*near)
  const height=Math.round(width*9/16)
  const x=Math.round(pan*Math.max(-42,p.x-width*.3)-near*46-campMargin*(1-pan))
  const y=Math.round(state.ground-height*(.75-.01*stand-.15*near))
  world.clearRect(-campMargin,0,world.canvas.width,world.canvas.height)
  if(x<-60)oak(world,t,-174,camp.y-10)
  world.drawImage(cache.canvas,-campMargin,0)
  if(phase==='rise')morning(world,state,t)
  if(x<bridge.end)belfry(world,state,t)
  if(x+width>630){
    for(const u of [777,1300])banner(world,u,exit.y,t)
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
  if(phase==='rise'&&age<standTime)wakeKnight(world,p,t,age/standTime)
  else knight(world,p,t)
  if(phase==='climb'&&p.on)jumpHint(world,state,t)
  c.imageSmoothingEnabled=false
  c.drawImage(world.canvas,x+campMargin,y,width,height,0,0,c.canvas.width,c.canvas.height)
}
