import {RESPAWN_TIME,RETURN_LAND as landAt,grips,H} from './climb.js'
import {box,sprite} from './stone.js'
import {knight,grasp,climbingKnight} from './knight.js'
import {horse} from './horse.js'
import {dismount} from './gallop.js'

const clamp=u=>Math.min(1,Math.max(0,u))
const smooth=u=>clamp(u)**2*(3-2*clamp(u))
const plumage={
  '#':'#15132c',d:'#253058',b:'#305997',s:'#438ad1',l:'#79e3ff',
  i:'#baf6ff',w:'#fffde6',a:'#ffdc85',o:'#ff8737',r:'#bb4137'
}
const swallow=[
  '.....######.......',
  '....#illssb#......',
  '...#llsssss##.....',
  '...#ssbbbbbdb#....',
  '..##b#w#dbbssb#...',
  '.#oa####bslllsb#..',
  '#ooo#rrosssssbb##.',
  '.###aooorbdssbbbd#',
  '...#waaoorbbbbbdd#',
  '...#wwwaaaadddd##.',
  '....#wwwwwibb##...',
  '.....##wibb##.....',
  '.......####.......'
]
// Each key folds the primaries further back. The two wings lead and follow
// by one frame, opening fully on the lift and tucking in for the glide.
const wings=[
  ['..##......','..#l#.....','.#il#.....','.#ls#.....','.#lsb#....','#lssb#....','#lsbsb#...','#sbsbs#...','#bsbsbs#..','.#bsbsb#..','.#dbslsb#.','..#dbslb#.','...#dbss#.','....#dbb#.','.....####.'],
  ['......###..','....##il#..','...#ills#..','..#llssb#..','..#lsbb##..','.#lsbssb#..','.#sbssb#...','#sbsbb##...','#bsbllb#...','#dbslb#....','.#bssb#....','..#bb#.....','...##......'],
  ['........####','......##ill#','....##llss#.', '..##lsbbb##.','.#ssbsllsb#.','#bbsbsbb##..','#dsblssb#...','#dbssbb#....','.#####......'],
  ['.....#########','..###illlssbd#','.#llsssbbbb##.','#bsbblllsb#...','#dbbsbb###....','.##ssb#.......','...###........'],
  ['..#####.......','.#sllls###....','#bsbbsssss###.','#dbsbbbbbsss##','.#dbsssssbbbd#','..##bbsbb####.','....#####.....'],
  ['..####......','.#sllb#.....','#bslss##....','#dbbsssb#...', '.#bsbbssb#..','.#dbssbbss#.','..#dbbbsssb#','...#dsbbbbb#','....##bb####','......##....'],
  ['.#####....','#sllsb#...','#bsssb#...','#dbbsbs#..','.#slbsb#..','.#bslbs#..','.#dbsbsb#.','..#dbbbs#.','..#dsbbs#.','...#dbbb#.','....##bb#.','......##..']
]
const offsets=[[-4,-13],[1,-10],[2,-7],[2,-3],[2,-2],[2,-2],[1,-1]]
export function bird(c,x,y,beat,glide,turn,perched=false){
  c.save()
  c.translate(Math.round(x),Math.round(y))
  c.scale(turn?-1:1,1)
  function wing(phase,far){
    const i=Math.round(3+3*Math.sin(phase)*(1-glide))
    const [u,v]=offsets[i]
    if(far){
      c.save()
      c.translate(-3,-1)
      c.scale(-1,1)
    }
    sprite(c,u,v-2,wings[i],plumage)
    if(far)c.restore()
  }
  if(!perched)wing(beat+.6,true)
  const tail=Math.round(Math.sin(beat-.8))
  sprite(c,6,tail-3,[
    '......####','...###lsb#','###bsbb##.','#sbbd##...','#ddbdbb###','.###bbssb#','....#####.'
  ],plumage)
  sprite(c,-10,-7,swallow,plumage)
  if(perched){
    sprite(c,0,-3,['..#####.....','.slllls##...','#ssbssss##..','#bbbbbbss##.','.###ddddbb##','....########'],plumage)
    if(beat%12<.45)box(c,plumage.d,-5,-3,3,2)
  }else wing(beat,false)
  sprite(c,-4,4,['.#..#..','#o##o#.','.##.##.'],plumage)
  c.restore()
}

// A red sling runs from the bird's feet to both gauntlets. The weight lags
// behind each turn, then the two ends curl back up as the knight lets go.
function sling(c,x,y,handX,handY,fold,age){
  const n=38
  for(const d of [-1,1]){
    for(let i=0;i<=n;i++){
      const u=i/n
      const dx=(handX-x)*u+d*(2+8*u+5*Math.sin(Math.PI*u))
      const flutter=Math.sin(9*u-age*26+d)*3*u
      const v=y+(handY-y)*u*(1-fold)+(18+4*d)*u*fold
      const a=x+dx*(1-fold)+fold*(d*(2+3*u)-12*u*u+flutter)
      box(c,'#301733',a-1,v,3,2)
      box(c,u>.84?'#ffcd56':u<.36?'#fe7250':'#e9283f',a,v)
    }
  }
}
const releaseAt=1.65
function rescue(c,p,t,age){
  const {x,y,fallX}=p
  const lift=smooth((age-.05)/.84),approach=smooth((age-.38)/1.21)
  const coast=smooth((age-.74)/.2)*(1-smooth((age-1.08)/.25))
  const beat=age*32-4*coast
  const distance=fallX-x
  const high=165-Math.abs(distance)*.058
  const lower=smooth((age-.91)/.74)
  const hang=1-lower
  const u=x+distance*(1-approach)-10*Math.sin(Math.PI*approach)
  const v=H+94+(high-H-94)*lift+(y-44-high)*lower
  const swing=Math.sin(approach*Math.PI*2)*9
  const drop=clamp((age-releaseAt)/(landAt-releaseAt))
  const free=clamp((age-releaseAt)/.69)
  const rise=free*free
  const bx=u-7*hang+100*rise-18*Math.sin(free*Math.PI)
  const by=v-52+2*Math.sin(beat-.5)*(1-coast)-217*rise
  const hx=u+swing,hy=v+hang*Math.sin(beat-1.2)+44*drop**2
  const fold=smooth(free*4)
  sling(c,bx,by+5,hx,hy-21,fold,age)
  if(age<landAt){
    knight(c,{...p,x:hx,y:hy,on:null,carried:true,swing,release:fold,face:-1,vy:0},t)
  }else land(c,p,t,age)
  bird(c,bx,by,beat,coast,free>.26)
  // Two loose blue feathers drift down after the release.
  for(let i=0;i<2;i++){
    const a=age-releaseAt-i*.12
    if(a<=0||a>=.51)continue
    const px=x-13-12*i+Math.sin(a*14+i)*9,py=y-92+a*125
    const d=Math.sign(Math.cos(a*14+i))
    box(c,plumage.b,px,py,4,2)
    box(c,plumage.l,px,py,3)
    box(c,plumage.i,px+2+2*d,py-1,2)
  }
}

function dirt(c,x,y,age,count,speed){
  for(let i=0;i<count;i++){
    const a=age-(i%5)*.021
    if(a<0)continue
    const vy=speed*(.55+(i*13%17)*.034)
    const u=x+(i%2?1:-1)*((i*3%11)+a*(18+i*19%77))
    const v=y-vy*a+300*a*a
    if(v>y+1)continue
    const w=2+i%4
    box(c,'#301e31',u-1,v-1,w+2,w+1)
    box(c,i%2?'#9c5031':'#705263',u,v-1,w,w)
    box(c,i%2?'#f3a564':'#e0ad88',u,v-1,w-1)
  }
}
function burrow(c,p,t,age){
  const {x,y}=p
  const open=smooth(age/.8)*(1-smooth((age-1.38)/.43))
  for(let i=-22;i<=22;i++){
    const h=Math.round(Math.sqrt(1-(i/22)**2)*open*5)
    if(!h)continue
    box(c,'#69423c',x+i,y-h,1,2*h+1)
    box(c,'#150f2a',x+i,y-h+1,1,2*h-1)
  }
  if(age<landAt){
    const haul=smooth((age-.51)/.63)
    const leap=clamp((age-1.12)/(landAt-1.12))
    const depth=46-36*haul-10*smooth(leap*3)-144*leap*(1-leap)
    c.save()
    c.beginPath()
    c.rect(x-60,y-120,120,121)
    c.clip()
    knight(c,{...p,x:x-5*(1-haul),y:y+depth,on:null,
      climbingOut:leap<.15,air:.3,power:1,vy:350*(leap-.5)},t)
    for(const d of [1,-1]){
      const grab=smooth((age-(d===1?.26:.59))/.18)
      if(grab&&leap<.1)grasp(c,x+d*12,y+5-grab*11-Math.sin(grab*Math.PI)*9)
    }
    c.restore()
  }else land(c,p,t,age)
  for(let i=-5;i<=5;i++){
    const h=Math.round(open*(2+(i*17+99)%5))
    if(!h)continue
    box(c,'#351f34',x+i*4-2,y-h+3,6,h)
    box(c,'#9b5441',x+i*4-2,y-h+3,5,Math.min(h,3))
    box(c,i%2?'#efad65':'#91b33e',x+i*4-2,y-h+3,4)
  }
  dirt(c,x+12,y,age-.26,10,106)
  dirt(c,x-12,y,age-.59,12,126)
  dirt(c,x,y,age-1.1,31,194)
}
// Each hand reaches two courses higher while the other supports the weight.
function hold(side,age){
  let x=side*9,y=side<0?104:93
  for(const grip of grips){
    if(Math.sign(grip.x)!==side)continue
    if(age<grip.at){
      const u=smooth(1+(age-grip.at)/.15)
      return {x:x+(grip.x-x)*u+side*Math.sin(u*Math.PI),y:y+(grip.y-y)*u}
    }
    x=grip.x
    y=grip.y
  }
  return {x,y}
}
function climb(c,p,t,age){
  const top=grips.at(-1).at,vault=top+.28
  if(age<vault){
    const hands=[hold(-1,age),hold(1,age)]
    // The opposite boot follows each reach, then braces for the pull.
    const feet=[hold(1,age-.025),hold(-1,age-.025)].map(({x,y})=>({x:-x*.61,y:y+14}))
    const pull=smooth((age-top)/.28),turn=smooth((age-top-.12)/.16)
    const body={
      x:(feet[1].y-feet[0].y)*.11+2*Math.sin(pull*Math.PI),
      y:(hands[0].y+hands[1].y)/2+15-21*pull
    }
    // Hook the right knee over the rim before pushing off and turning.
    feet[1].y-=14*smooth((age-top)/.19)+12*turn
    feet[0].y-=23*smooth((age-top-.06)/.22)
    hands[1].y-=26*turn
    hands[0].y-=16*smooth((age-top-.095)/.18)
    climbingKnight(c,p,t,body,hands,feet,turn)
  }else if(age<landAt){
    const u=(age-vault)/(landAt-vault)
    const y=p.y-6*(1-u)-30*u*(1-u)
    knight(c,{...p,y,on:null,air:.3,power:1,vy:(60*u-24)/(landAt-vault)},t)
  }else land(c,p,t,age)
  // Tiny chips break loose at the contact point and fall past the boots.
  for(const grip of grips){
    const a=age-grip.at
    if(a<0||a>.41)continue
    for(let i=0;i<3;i++){
      const x=p.x+grip.x+Math.sign(grip.x)*(3+a*(9+14*i))
      const y=p.y+grip.y+1+a*(420*a-27*i)
      const w=i===1?2:1
      box(c,'#20192e',x-1,y,w+2,w+1)
      box(c,i===1?'#e4b996':'#9d8592',x,y,w,w)
    }
  }
}
function ride(c,p,t,age){
  const saddle=horse(c,p,t,age)
  if(age<dismount){
    knight(c,{...p,...saddle,mounted:true,on:null,vx:160},t)
  }else if(age<landAt){
    const duration=landAt-dismount,u=(age-dismount)/duration
    const x=saddle.x+(p.x-saddle.x)*u
    const lift=154
    const y=saddle.y+(p.y-saddle.y)*u-lift*u*(1-u)
    const vy=(p.y-saddle.y+lift*(2*u-1))/duration
    knight(c,{...p,x,y,on:null,air:u*duration,power:1,vx:(p.x-saddle.x)/duration,vy},t)
  }else land(c,p,t,age)
}
function land(c,p,t,age){
  const a=age-landAt
  knight(c,{...p,hard:true,impact:Math.max(0,.22-a)},t)
  for(let i=0;i<14;i++){
    const f=a*3-i%4*.07
    if(f<0||f>1)continue
    const x=p.x+(i%2?1:-1)*(6+f*(14+i%5*6))
    const y=p.y-3-Math.sin(f*Math.PI)*(3+i%3*3)
    const w=Math.ceil(6*(1-f))
    box(c,'#ae7155',x,y,w+1,w)
    box(c,'#ffdea2',x,y-1,w,Math.ceil(w*.7))
  }
}
// Frame the rescue without cropping distant falls. Ease back to the exact
// gameplay scale before the controls unlock, keeping the sky and HUD still.
export function returnCamera(p){
  const age=RESPAWN_TIME-p.respawning
  if(p.rescue==='horse'){
    const pan=Math.round(150*smooth(age/.56)*(1-smooth((age-.56)/1.46)))
    const zoom=1+1.32*smooth(age/.67)*smooth(p.respawning/.74)
    return {zoom,pivot:284,pan}
  }
  if(p.rescue==='climb'){
    const swell=smooth(age/.73)*smooth(p.respawning/.78)
    return {zoom:1+1.5*swell,pivot:H-36*smooth((age-.74)/.91)}
  }
  const carried=p.rescue==='swallow'
  const swell=smooth(age/(carried?1.18:.82))*smooth(p.respawning/.74)
  const amount=carried ? .5-.25*smooth((p.fallX-300)/300):.83
  const pivot=carried?92+146*smooth((age-1)/.75):314
  return {zoom:1+swell*amount,pivot}
}
export function homecoming(c,p,t){
  const age=RESPAWN_TIME-p.respawning
  if(p.rescue==='horse')ride(c,p,t,age)
  else if(p.rescue==='climb')climb(c,p,t,age)
  else if(p.rescue==='swallow')rescue(c,p,t,age)
  else burrow(c,p,t,age)
}
