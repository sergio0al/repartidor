import {RESPAWN_TIME,H} from './climb.js'
import {box,sprite} from './stone.js'
import {knight,grasp} from './knight.js'

const clamp=u=>Math.min(1,Math.max(0,u))
const smooth=u=>clamp(u)**2*(3-2*clamp(u))
const plumage={
  '#':'#15132c',d:'#36213b',b:'#622f3b',m:'#98473a',h:'#cf7141',
  l:'#f3a75d',g:'#ffa231',y:'#ffdb65',a:'#ffef9d',
  s:'#58587d',i:'#98aed1',w:'#dae7ec',f:'#fffee5'
}
const head=[
  '.........#########...',
  '.......##ffffffffw##.',
  '......#ffwwffffwwww#.',
  '.....#fffwwwwwwwwii#.',
  '....#fffffffffwwwwii#',
  '....#wwy###iwwwwiwi#.',
  '...#yyg#y#fwwwwiwwi#.',
  '..#yaggb##iwfiwwiwi#.',
  '.#yayyyyggiwffwiwi#..',
  '#ygygggg#wwwfwiwiwi#.',
  '#gg#####iwffwwiwii##.',
  '#g#...#iwwfwiiwii#...',
  '.#....#iwwwiiwis#....',
  '.....#iwiiwisii#.....',
  '.....##isiis#i#......',
  '.......##i##.#.......',
  '.........#...........'
]
const body=[
  '......#################..........',
  '....##hhllllhhhhhmmmmmm##........',
  '...#mhhhhhhmmmmmmmmmmmbbb###.....',
  '..#mmmmhhhhmmmmbbbbmmmmbbdbb##...',
  '..#bmmmmmmbbbbbbmhhmmmmbbbdddd###',
  '.#mbbbbmmmmmhmmmmbbbbbbbdddddbbd#',
  '.#hmmmbmmhhhhhhmmmmmmbbdbbbbdd##.',
  '#lhhmmhhmmmmbbbbbbbbbbddddd###...',
  '#hlhhmmmbbbmhmmmbbbbbdddd##......',
  '#mhhmbbhmhmmmbbbbdddddd##........',
  '.#mmbbmmmmbbbdddbbdd###..........',
  '.#bbmbbbbdddbbbdd###.............',
  '..##bbbbdddddd###................',
  '....##########...................'
]
const talon=['.####.','#bhhm#','#dmmb#','.###..','.#yg#.','.#yg#.','#yg#g#','#g#.#.','.#....']

// Draw a tapered feather on the pixel grid, from the wing joint to its tip.
function feather(c,x,y,u,v,r,shade,edge){
  const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)))
  // Ink the entire outline before painting the interior. Drawing both at
  // each step would overwrite the preceding colour with the next outline.
  for(const border of [1,0]){
    for(let i=0;i<=n;i++){
      const f=i/n,a=Math.round(x+(u-x)*f),b=Math.round(y+(v-y)*f)
      const w=Math.round(r*(1-f**3))+border
      box(c,plumage[border?'#':shade],a-w,b-w,2*w+1,2*w+1)
      if(!border&&w>0)box(c,plumage[edge],a-w,b-w,2*w+1,1)
    }
  }
}
function wing(c,phase,far){
  const beat=Math.sin(phase),tip=Math.sin(phase-.58)
  const dx=far?-1:1,span=1-.28*Math.abs(beat)
  const elbow=dx*11*span,wrist=dx*24*span
  const lift=beat*13-4
  const bend=lift+tip*12
  const a=far?'b':'m',b=far?'d':'b'
  for(let i=0;i<7;i++){
    const fraction=i/6
    feather(c,wrist-3*dx,bend+2,
      dx*span*(56-24*fraction)+7*fraction,bend+tip*(22-19*fraction)+i*3-8,
      2.7,i<2?b:'d',i<3?'h':a)
  }
  for(let i=6;i>=0;i--){
    const f=i/6
    feather(c,elbow*f,lift*f,dx*(10+i*3)*span+4,
      8+bend*f,3,b,a)
  }
  feather(c,0,0,elbow,lift,5,a,far?'m':'l')
  feather(c,elbow,lift,wrist,bend,5,a,far?'m':'l')
  for(let i=0;i<6;i++){
    const f=i/6
    feather(c,elbow*f,lift*f,elbow*f+dx*8,lift*f+4,2,a,'h')
  }
}
function eagle(c,x,y,age,release){
  c.save()
  c.translate(Math.round(x),Math.round(y))
  const phase=age*Math.PI*2/.39
  wing(c,phase+.1,true)
  for(let i=0;i<4;i++)feather(c,12,1,33+i*2,9-i*4,3,'i','f')
  sprite(c,-13,-5,body,plumage)
  wing(c,phase,false)
  sprite(c,-23,-10+Math.round(Math.sin(phase)*1.5),head,plumage)
  for(const d of [-1,1]){
    const foot=d*(10+Math.round(release*3))
    const h=21-Math.round(13*release)
    feather(c,d*5,4,foot,h-6,2,'m','h')
    sprite(c,foot-3,h-6,talon,plumage)
  }
  c.restore()
}
const releaseAt=1.65,landAt=1.93
function rescue(c,p,t,age){
  const {x,y,fallX}=p
  const distance=fallX-x
  const glide=smooth((age-.37)/1.22)
  const lift=smooth((age-.03)/.87)
  const drop=smooth((age-.94)/.71)
  const beat=Math.sin(age*Math.PI*2/.39)
  const top=161-Math.abs(distance)*.08
  const start=H+88
  const u=x+distance*(1-glide)
  const v=start+(top-start)*lift+(y-44-top)*drop+3*beat*(1-drop)
  const release=clamp((age-releaseAt)/(landAt-releaseAt))
  const exit=clamp((age-releaseAt)/.68)
  if(age<landAt){
    knight(c,{...p,x:u,y:v+44*release**2,on:null,carried:true,face:-1,vy:0},t)
  }else land(c,p,t,age)
  // The eagle releases both shoulders, banks left and climbs out of view.
  eagle(c,u-exit*exit*198,v-41-164*exit*exit-20*exit,age,smooth(exit*4))
  for(let i=0;i<7;i++){
    const f=age-1.42-.061*i
    if(f<0||f>.48)continue
    const a=x-24-i*2+Math.sin(12*f+i)*10,b=y-90+f*113
    box(c,i%2?'#fffbd9':'#cb7443',a,b,4,2)
    box(c,'#fef5b9',a+Math.sign(Math.cos(f*16))*3,b-1,2)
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
  const eagle=p.deaths%2===1
  const swell=smooth(age/(eagle?1.18:.82))*smooth(p.respawning/.74)
  const amount=eagle ? .5-.25*smooth((p.fallX-300)/300):.83
  const pivot=eagle?92+146*smooth((age-1)/.75):314
  return {zoom:1+swell*amount,pivot}
}
export function homecoming(c,p,t){
  const age=RESPAWN_TIME-p.respawning
  if(p.deaths%2)rescue(c,p,t,age)
  else burrow(c,p,t,age)
}
