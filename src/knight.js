import {FALL_TIME,RISE_TIME,windAt} from './climb.js'
import {ceremony} from './ceremony.js'
import {box,sprite} from './stone.js'

const palette={
  '#':'#15132c',s:'#393755',b:'#586089',l:'#93aaca',a:'#cde3ed',
  w:'#ffffeb',g:'#ec983c',y:'#ffdb65',f:'#fff7a4',r:'#bf1835',
  d:'#791435',o:'#ff403d',p:'#ff8a50',t:'#42edff'
}
const helm=[
  '.....#######.....',
  '...##laawwwa##...',
  '..#blaawwwwwaa#..',
  '.#sblaawwwaaall#.',
  '.#sbllaaaaaaall#.',
  '.#bblllllaaaabb##',
  '##bbb#gyyyyyyyyg#',
  '#sblb#f##########',
  '#sbly#g###tt##tt#',
  '#sbbg#yl#########',
  '.#sbb#waaaaallla#',
  '.#ssb#la#al#al#l#',
  '..#sb#ba#al#al#b#',
  '...##sbl#ll#lb#s#',
  '.....##sbbblbb##.',
  '.......#######...'
]
const chest=[
  '...#########..',
  '..#drooooppr#.',
  '.#rrdroorrdd#.',
  '.#dgyyggggblb#',
  '#blfylblawwwl#',
  '#bla#bllaaall#',
  '#sbb#sblllab#.',
  '.#ss#sbbllbs#.',
  '.#d##ddgyygd#.',
  '.#rbbsgffg#b#.',
  '#dslab####sl#.',
  '######..#####.'
]
const boot=['.####..','#slla#.','#sbbbs#','#baall#','#######']
const guard=['.######.','#gyllyy#','#yrrogg#','#gryyog#','#grfydg#','.gdydd#.','.#gdg#..','..#g#...','...#....']
const fist=['.###.','#law#','#bbl#','#sbb#','.###.']

// Each pose places the torso, visor, boots and both hands relative to the feet.
// The coordinates between keys are interpolated, then snapped to whole pixels.
const idle=[0,0,0,0, -4,0,4,0, -7,-8,7,-10]
const crouch=[-2,6,4,1, -6,0,6,0, -9,-5,9,-5]
const launch=[2,-2,2,0, -6,0,5,-4, -10,-13,10,-19]
const rising=[2,-1,1,0, -9,-4,6,-9, -10,-10,10,-22]
const apex=[0,1,1,1, -6,-8,7,-6, -11,-12,11,-14]
const falling=[-1,0,0,1, -5,-5,6,0, -11,-19,10,-19]
const plunge=[0,-1,-1,2, -6,0,5,-2, -9,-22,9,-23]
const land=[0,6,3,1, -6,0,6,0, -9,-5,9,-3]
const run=[
  [1,0,2,0,-7,-3,6,0,-5,-9,8,-12],
  [1,1,2,0,-5,-5,3,0,-3,-9,7,-10],
  [1,0,2,0,-1,-6,0,0,-5,-9,6,-8],
  [1,-1,2,0,5,-4,-4,-1,-8,-11,5,-8],
  [1,0,2,0,6,0,-7,-3,-10,-12,4,-8],
  [1,1,2,0,3,0,-5,-5,-9,-10,5,-9],
  [1,0,2,0,0,0,-1,-6,-8,-9,6,-10],
  [1,-1,2,0,-4,-1,5,-4,-7,-9,8,-12]
]
const mix=(a,b,q)=>a.map((v,i)=>v+(b[i]-v)*Math.max(0,Math.min(1,q)))
function pose(p,t){
  if(p.mounted)return [0,0,2,1,2,1,2,1,-6,-10,11,-11]
  if(p.carried){
    const kick=2*Math.sin(t*11),lean=Math.round(p.swing*.33)
    const hold=[0,0,lean,2,-5-lean,-2+kick,4-lean,-2-kick,-10,-21,10,-21]
    return mix(hold,falling,p.release)
  }
  if(p.climbingOut)return [-2,3,4,0,-6,0,6,-3,-9,-6,12,-7]
  if(p.flying)return mix(apex,rising,.35-p.vy/640+.1*Math.sin(t*5))
  if(p.down){
    if(p.rising>0)return mix(land,idle,(p.rising/RISE_TIME-.62)/.38)
    return mix(plunge,land,(FALL_TIME-p.impact)/.062)
  }
  if(p.charging)return mix(idle,crouch,.24+.76*p.charge)
  if(p.on&&Math.abs(p.slide)>8){
    const lean=Math.sign(p.slide)*p.face
    return mix(idle,[0,2,-2*lean,0,-6,0,6,0,-11,-13,10,-16],Math.abs(p.slide)/50)
  }
  if(p.recoil>0)return mix(apex,[0,3,-2,1,-6,-3,6,-3,-9,-11,9,-11],p.recoil*10)
  if(!p.on){
    if(p.vy<0){
      if(p.air<.06)return mix(launch,rising,p.air/.06)
      return mix(rising,apex,(p.vy+170)/145)
    }
    if(!p.power)return mix(idle,plunge,p.air/.29)
    return p.vy<185?mix(apex,falling,p.vy/185):mix(falling,plunge,(p.vy-185)/310)
  }
  if(p.impact>0){
    const age=1-p.impact/(p.hard ? .22 : .14)
    const bent=p.hard?land:mix(idle,land,.66)
    return age<.19?mix(idle,bent,.5+age*2.7):mix(bent,idle,(age-.19)/.81)
  }
  if(p.walk){
    const phase=p.walk*22%8,i=Math.floor(phase)
    return mix(run[i],run[(i+1)%8],phase-i)
  }
  return mix(idle,[0,-1,0,0,-4,0,4,0,-7,-9,7,-11],.5+.5*Math.sin(t*3))
}

// Fill adjacent columns together, including the narrow tip on a fast fall.
// The cloth stays attached even when two samples differ by several pixels.
function ribbon(c,x,y,length,curve,thickness,colors,stepX=-1){
  let lastTop=y,lastBottom=y+thickness(0)-1
  for(let i=0;i<=length;i++){
    const u=i/length
    const top=y+Math.round(curve(u))
    const bottom=top+Math.max(1,Math.round(thickness(u)))-1
    const lo=Math.min(top,lastBottom),hi=Math.max(bottom,lastTop)
    const bend=(1-Math.abs(stepX))*3*Math.sin(Math.PI*u)
    const w=hi-lo+1,dx=x+Math.round(i*stepX-bend)
    box(c,colors[0],dx,lo,1,w)
    if(w>1)box(c,colors[1],dx,lo,1,w-1)
    if(w>2)box(c,colors[2],dx,lo,1,Math.ceil(w*.46))
    if(w>4)box(c,colors[3],dx,lo)
    if(w>6)box(c,'#ee6b3d',dx,hi-2)
    lastTop=top
    lastBottom=bottom
  }
}
// The sprite is mirrored by facing. Project world-right into its local
// coordinates so the cloth keeps blowing east even when the knight turns.
function cloth(c,p,t,x,y,length,curve,thickness,colors,plume=false){
  const wind=windAt(p.y)
  if(!wind)return ribbon(c,x,y,length,curve,thickness,colors)
  const direction=-1+(1+p.face)*wind
  const fold=1-Math.abs(direction)
  const phase=t*12-p.x*.022+(plume?1.4:0)
  const lift=Math.max(-.55,Math.min(1,p.vy/380))
  const reach=plume?26:35
  ribbon(c,x,y,Math.round(length+(reach-length)*wind),u=>{
    const ripple=Math.sin(8*u-phase)*3+Math.sin(13*u-phase*1.35)*1.25
    const arc=plume?-5*Math.sin(Math.PI*u)-2:-6*u
    const stream=u*(ripple-lift*10)+arc*(plume?Math.min(1,u*7):1)
    return (1-wind)*curve(u)+wind*stream+fold*(plume?-14:10)*u
  },u=>thickness(u)+(plume?0:wind*4*Math.sin(Math.PI*u)),colors,direction)
}
function cape(c,p,t,x,y,breeze=0){
  const speed=p.on?(p.walk ? .9 : .35):Math.min(1,Math.abs(p.vx)/150)
  const lift=p.on?0:Math.max(-.55,Math.min(1,p.vy/380))
  const spread=Math.round((16+speed*10+p.charge*3+5*breeze)*(1-.4*Math.max(0,lift)))
  const slope=p.on?Math.min(-y-3,7-7*speed):7-9*speed-23*lift
  cloth(c,p,t,x+2,y,spread,
    u=>u*(slope-7*breeze)+Math.sin(6*u-t*7)*u*2.35,
    u=>1+10*(1-u)**.68+1.5*Math.sin(6*u),
    ['#541536','#aa1236','#e92536','#ff6b40'])
}
function plume(c,p,t,breeze=0){
  const tilt=p.on?0:Math.max(-.55,Math.min(1,p.vy/390))
  cloth(c,p,t,-1,-34,19,
    u=>-4*Math.sin(u*Math.PI)+u*(3-12*tilt-4*breeze)+Math.sin(6*u-t*8)*u*2,
    u=>1+5*(1-u)+2*Math.sin(Math.PI*u),
    ['#711435','#bd1536','#f22735','#ff8144'],true)
}

function limb(c,x,y,u,v){
  const length=Math.max(1,Math.ceil(Math.hypot(u-x,v-y)))
  for(const [w,color] of [[5,'#14152c'],[3,'#59698c']]){
    for(let i=0;i<=length;i++)box(c,color,x+(u-x)*i/length-(w>>1),y+(v-y)*i/length-(w>>1),w,w)
  }
}

// Rotate individual armour pieces on the pixel grid, keeping boots, hand
// and shield planted independently while the helmet and torso roll forward.
function part(c,rows,x,y,angle){
  const co=Math.cos(angle),si=Math.sin(angle)
  const w=Math.max(...rows.map(row=>row.length)),h=rows.length
  const r=Math.ceil(Math.hypot(w,h)/2)
  for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
    const u=Math.floor(i*co+j*si+w/2),v=Math.floor(j*co-i*si+h/2)
    const color=palette[rows[v]?.[u]]
    if(color)box(c,color,x+i,y+j)
  }
}
function fallen(c,p,t){
  const age=FALL_TIME-p.impact
  const rising=p.rising/RISE_TIME
  if(rising>.63||(!rising&&age<.062))return false
  const fall=Math.min(1,(age-.062)/.085)
  const push=Math.min(1,rising/.63)
  const prone=rising ? 1-push : fall
  const bounce=!rising&&age>.147?Math.sin((age-.147)*Math.PI/.133)*3:0
  const breath=age>=FALL_TIME&&!rising?Math.sin(t*3)*.65:0
  const tilt=prone*1.49
  const hipX=-2-3*prone,hipY=-6-bounce+breath
  const headX=3+8*prone,headY=-17+9*prone-bounce+breath-3*Math.sin(push*Math.PI)
  box(c,'#1b153c99',-17,0,35,2)
  cloth(c,p,t,hipX-1,hipY-4,17,u=>u*4+Math.sin(4*u-t*4)*u, u=>7-6*u,
    ['#641333','#981838','#c52837','#fd663d'])
  for(const sign of [-1,1]){
    const toe=-11*prone+sign*5
    limb(c,hipX,hipY,toe,-3)
    sprite(c,Math.round(toe)-3,-5,boot,palette)
  }
  limb(c,hipX+4,hipY-3,10,-3)
  sprite(c,8,-5,fist,palette)
  part(c,chest,hipX,hipY,tilt)
  const brimX=headX+Math.sin(tilt)*8,brimY=headY-Math.cos(tilt)*8
  cloth(c,p,t,brimX,brimY-3,17,u=>Math.sin(4*u+t*4)*u-4*u, u=>5-4*u,
    ['#711435','#bd1536','#f22735','#ff8144'],true)
  part(c,helm,headX,headY,tilt)
  const hand=-8+7*prone
  limb(c,hipX,hipY-2,hand,-4)
  part(c,guard,hand,-5,tilt*.55)
  if(!p.wake&&age>.21){
    for(let i=0;i<3;i++){
      const a=i*2.094+t*4
      const x=headX+Math.cos(a)*11,y=headY-16+Math.sin(a)*3
      box(c,'#7d442f',x-2,y,5,2)
      box(c,'#ffcb41',x-2,y,5)
      box(c,'#fff5b4',x,y-2,1,5)
    }
  }
  return true
}
export function grasp(c,x,y){
  limb(c,x,y+11,x,y+1)
  sprite(c,x-2,y-2,fist,palette)
}
function lookoutPose(rest,{scan,shield,lean,gaze,nod}){
  let stance=rest
  // Keep the soles on the parapet as he shades his eyes, adjusts the
  // buckler, bends towards the swallow or follows it into the sky.
  if(scan)stance=mix(rest,[1,-1,1,0,-4,0,4,0,-8,-10,11,-24],scan)
  if(shield)stance=mix(rest,[-1,1,1,1,-4,0,4,0,-3,-14,5,-12],shield)
  if(lean)stance=mix(rest,[2,4,2,1+nod,-4,0,4,0,-7,-6,12,-7],lean)
  if(gaze)stance=mix(rest,[-1,-1,-1,-1,-4,0,4,0,-8,-8,6,-11],gaze)
  return stance
}
const closedHelm=helm.map(row=>row.replaceAll('t','#'))
export function knight(c,p,t,watch){
  const b=(...args)=>box(c,...args)
  c.save()
  c.translate(Math.round(p.x),Math.round(p.y))
  c.scale(p.face,1)
  if(p.flying){
    c.translate(0,Math.round(2*Math.sin(t*5)))
    for(let i=0;i<9;i++){
      const phase=(t*1.6+i/9)%1
      const x=Math.round(Math.sin(i*17+t*3)*12)
      const y=Math.round(-7+phase*18)
      b(phase<.6?'#fff5b4':'#9aefff99',x,y,2,2)
      if(i%3===0)b('#fffde5',x,y-1,1,4)
    }
  }
  if(p.down&&fallen(c,p,t)){c.restore();return}
  const rest=pose(p,t)
  const [x,y,hx,hy,bx,by,fx,fy,sx,sy,ax,ay]=(watch?lookoutPose(rest,watch):rest).map(Math.round)
  if(p.on){
    b('#231b38aa',-10,0,21,2)
    b('#231b38',-6,0,14)
  }else if(p.vy>335||p.vy< -270){
    const sign=Math.sign(p.vy)
    for(let i=0;i<4;i++){
      const len=2+Math.floor((t*105+i*4)%11)
      b('#fff5ccad',(i%2?1:-1)*(12+i),-16-sign*(len+8),1,len)
    }
  }
  cape(c,p,t,x-4,y-15,watch?.breeze)
  if(watch?.scan){
    const elbowX=ax+1,elbowY=Math.round((ay+y-12)/2+1)
    limb(c,x+3,y-12,elbowX,elbowY)
    limb(c,elbowX,elbowY,ax,ay)
  }else limb(c,x+3,y-12,ax,ay)
  sprite(c,ax-2,ay-2,fist,palette)
  for(const [hip,foot,sole] of [[-3,bx,by],[3,fx,fy]]){
    if(p.mounted&&hip>0)continue
    const knee=p.mounted?5:hip+Math.round((foot-hip)*.6)+Math.max(0,Math.round((y-sole)*.5))
    limb(c,x+hip,y-7,knee,sole-5)
    limb(c,knee,sole-5,foot,sole-3)
    sprite(c,foot-3,sole-5,boot,palette)
    if(p.mounted)b('#ffcf70',foot-3,sole,7)
  }
  sprite(c,x-7,y-18,chest,palette)
  limb(c,x-5,y-13,sx,sy)
  if(watch?.shield)part(c,guard,sx,sy,-.36*watch.shield)
  else sprite(c,sx-4,sy-4,guard,palette)
  c.translate(x+hx,y+hy)
  const tilt=watch ? .21*watch.lean+.14*watch.nod+.14*watch.shield-.24*watch.gaze : 0
  const visor=watch?.blink?closedHelm:helm
  const offset=Math.round(tilt*10)
  c.translate(offset,0)
  plume(c,p,t,watch?.breeze)
  sprite(c,-4,-34,['..###.','.#rrr#','#gyyyg','#ggggg'],palette)
  c.translate(-offset,0)
  if(tilt)part(c,visor,0,-23,tilt)
  else sprite(c,-8,-31,visor,palette)
  if(watch?.scan>.7)sprite(c,ax-x-hx-3,ay-y-hy-2,gauntlet,palette)
  if(t%5<.4)b('#ffffff',-2+Math.floor((t%5)*20),-28,2,2)
  c.restore()
}

// The opening turn and wall climb share the rear plates and visor.
const backHelm=[
  '.....#######.....',
  '...##laawwaa##...',
  '..#blaawwwaaal#..',
  '.#sblaaaaaaaall#.',
  '.#sbllllallllla#.',
  '.#bbllllallllbl#.',
  '#sggggggyyyyyyyg#',
  '#sbbsbbbblbbbbb#.',
  '.#sbsbbblblbblb#.',
  '.#ssbsbblblbblb#.',
  '.#ssbsbbbbbblbb#.',
  '..#ssbbbbbblbb#..',
  '..#bssbbbbbbbl#..',
  '...##ssbbbbb##...',
  '.....#######.....'
]
const turningHelm=[
  '.....#######.....',
  '...##laawwwa##...',
  '..#blaawwwwwaa#..',
  '.#sblaawwwaaall#.',
  '.#sbllaaaaaaall#.',
  '.#bblllllaaaabb#.',
  '#sgggggggyyyyyyg#',
  '#sblbbbbsbg#####.',
  '#sblbbbbbsg##tt##',
  '.#sbbbbbslg#####.',
  '.#sbbbbbbbyaaal#.',
  '..#ssbbbbbll#al#.',
  '..#bssbbbbbll#b#.',
  '...##ssbbbbbbl#..',
  '.....#########...'
]
// The gold stitching repeats the motif on the flag beside the knight.
const mantle=[
  '....#groooooporg#....',
  '....#rropoooorrr#....',
  '....#drrrroorrdd#....',
  '...#grdrroyorrdrg#...',
  '...#ordrroyorrdrg#...',
  '...#orrrogygorrdg#...',
  '..#grrroyryryorrdg#..',
  '..#grroyyyfyyyorrg#..',
  '..#grdroyryryorrdg#..',
  '.#grrdrrogygorrdrdg#.',
  '.#grrdrrooyorrdrrdg#.',
  '.#grrdrrroyorrdrrdg#.',
  '#grrrddrroorrddrrrdg#',
  '#dgggrdrroorrdrdgggd#',
  '####dgggggggggggd####',
  '....#############....'
]
function backCape(c,t,y,turn,tuck=0){
  for(let j=0;j<mantle.length;j++){
    const u=j/(mantle.length-1)
    const ripple=u*u*(3+1.6*Math.sin(5*u-t*3))
    const center=Math.round(-ripple-turn*(4+9*u))
    const row=y+j-Math.round((4*turn+tuck)*u)
    const width=1-turn
    for(let i=0;i<mantle[j].length;i++){
      const color=palette[mantle[j][i]]
      if(color)box(c,color,center+(i-10)*width,row)
    }
  }
}

const shoulder=['.####..','#laaw#.','#bllla#','#sbblb#','.####..']
const gauntlet=['.#####.','#lawwa#','#blaal#','#sbbbl#','.gyyg#.','.###...']
function turningCape(c,t,y,turn){
  if(turn>.08)ribbon(c,-2,y-15,Math.round(20*turn),
    u=>u*4+Math.sin(6*u-t*7)*u*2.35,
    u=>1+10*(1-u)**.68+1.5*Math.sin(6*u),
    ['#541536','#aa1236','#e92536','#ff6b40'])
}
function turnedHelm(c,p,t,progress){
  plume(c,p,t)
  sprite(c,-4,-34,['..###.','.#rrr#','#gyyyg','#ggggg'],palette)
  sprite(c,-8,-31,progress<.32?backHelm:progress<.63?turningHelm:helm,palette)
}

// The farthest stone can be just out of reach, especially at the lip.
// Limit the wrist and ankle travel to the proportions of the normal sprite.
function reach(x,y,target,length){
  const dx=target.x-x,dy=target.y-y
  const scale=length/Math.max(length,Math.hypot(dx,dy))
  return {x:x+dx*scale,y:y+dy*scale}
}
export function climbingKnight(c,p,t,body,hands,feet,turn){
  const {x,y}=body
  c.save()
  c.translate(p.x,p.y)
  turningCape(c,t,y,turn)
  for(const [i,side] of [-1,1].entries()){
    const ankle=reach(x+3*side,y-8,{x:feet[i].x,y:feet[i].y-3},6)
    const hand=reach(x+5*side,y-13,hands[i],8)
    const knee=ankle.x+side*1.5
    const bent=(y-8+ankle.y)/2-1
    limb(c,x+3*side,y-8,knee,bent)
    limb(c,knee,bent,ankle.x,ankle.y)
    box(c,palette.l,knee-1,bent-1,3)
    sprite(c,ankle.x-3,ankle.y-2,boot,palette)
    const elbowX=(x+5*side+hand.x)/2+side*2
    const elbowY=(y-13+hand.y)/2+1.5
    limb(c,x+5*side,y-13,elbowX,elbowY)
    limb(c,elbowX,elbowY,hand.x,hand.y)
    box(c,palette.l,elbowX-1,elbowY-1,3)
    sprite(c,hand.x-3,hand.y-2,gauntlet,palette)
    if(side<0)sprite(c,elbowX-4,elbowY-4,guard,palette)
    sprite(c,x+side*7-3,y-16,shoulder,palette)
  }
  c.translate(Math.round(x),Math.round(y))
  sprite(c,-7,-18,chest,palette)
  if(turn<.94)backCape(c,t,-17,turn,3)
  c.translate(Math.round(2*turn),0)
  turnedHelm(c,p,t,turn)
  c.restore()
}

export function openingKnight(c,p,t,progress){
  if(progress>=.91)return knight(c,p,t)
  const smooth=(from,to)=>{
    const v=Math.max(0,Math.min(1,(progress-from)/(to-from)))
    return v*v*(3-2*v)
  }
  const turn=smooth(.28,.91)
  const pivot=Math.sin(turn*Math.PI)
  const y=Math.round(-.5-.5*Math.sin(t*3))
  const headX=Math.round(Math.sin(Math.PI*smooth(.12,.83))*2)
  c.save()
  c.translate(p.x,p.y)
  box(c,'#231b38aa',-10,0,21,2)
  box(c,'#231b38',-6,0,14)
  for(const sign of [-1,1]){
    const foot=sign*Math.round(5-turn)
    const step=sign===1?Math.round(pivot*2):0
    limb(c,sign*3,y-7,foot,-3-step)
    sprite(c,foot-3,-5-step,boot,palette)
  }
  turningCape(c,t,y,turn)
  sprite(c,-7,y-18,chest,palette)
  for(const side of [-1,1]){
    const handX=side*Math.round(9-2*turn)
    const handY=y-8-(side>0?Math.round(2*turn):0)
    limb(c,side*5,y-13,handX,handY)
    sprite(c,handX-2,handY-2,fist,palette)
    if(turn<.6)sprite(c,side*7-3,y-16,shoulder,palette)
    if(side<0)sprite(c,handX-4,handY-4,guard,palette)
  }
  if(turn<.94)backCape(c,t,y-17,turn)
  c.translate(headX,y)
  turnedHelm(c,p,t,progress)
  c.restore()
}

// The knight raises the visor, draws his feet underneath him and pushes
// off the floor with the shield arm before straightening both knees.
export function wakeKnight(c,p,t,u){
  if(u>=.8)return knight(c,p,t)
  const ease=(a,b)=>{
    const v=Math.max(0,Math.min(1,(u-a)/(b-a)))
    return v*v*(3-2*v)
  }
  const look=ease(.06,.32),kneel=ease(.28,.56),rise=ease(.49,.8)
  const lean=kneel-rise
  const headTilt=.48*(1-look)+.18*lean
  const x=-4*(1-rise)+7*lean
  const y=8*(1-rise)-2*lean+.5*Math.sin(t*2)*(1-look)
  c.save()
  c.translate(p.x,p.y)
  box(c,'#100d23aa',-16,0,36,2)
  cloth(c,p,t,x-3,y-14,19,u=>u*(6+rise)+Math.sin(5*u-t*4)*u,
    u=>1+8*(1-u),['#541536','#aa1236','#e92536','#ff6b40'])
  for(const sign of [-1,1]){
    const foot=11*(1-kneel)+sign*(4+lean*2)
    const knee=foot*.6+3*(1-rise)
    limb(c,x,y-9,knee,-7-2*lean)
    limb(c,knee,-7-2*lean,foot,-3)
    sprite(c,foot-3,-5,boot,palette)
  }
  limb(c,x+3,y-11,7,-9)
  sprite(c,5,-11,fist,palette)
  part(c,chest,x,y-12,headTilt*.58)
  const hand=5-kneel*12
  limb(c,x-4,y-12,hand,-7+3*lean)
  part(c,guard,hand,-7+3*lean,-.4*(1-kneel))
  const hx=x+4*(1-look)+2*lean,hy=y-23+2*(1-look)
  cloth(c,p,t,hx+3,hy-10,21,v=>v*(14-11*look)-5*Math.sin(v*Math.PI)+v*Math.sin(t*5+5*v),
    v=>1+5*(1-v)+2*Math.sin(Math.PI*v),['#711435','#bd1536','#f22735','#ff8144'],true)
  part(c,helm,hx,hy,headTilt)
  c.restore()
}

// A straight-on visor lets the knight look down at the jewel, then up at us.
const royalHelm=[
  '.....#######.....',
  '...##laawwwa##...',
  '..#blaawwwwwaa#..',
  '.#sblaawwwaaall#.',
  '.#sbllaaaaaaall#.',
  '#bblllllaaaabbbb#',
  '#gyyyyyyfyyllyyg#',
  '#g#############g#',
  '#y###tt###tt###y#',
  '#g#############g#',
  '.#waaaaaaaaalll#.',
  '.#la#al#l#al#al#.',
  '..#b#al#l#al#l#..',
  '...#sll#b#llb#...',
  '....##sbbbl##....',
  '......#####......'
]
export function coronation(c,p,t,age,center,crown){
  const ease=(a,b)=>{
    const u=Math.min(1,Math.max(0,(age-a)/(b-a)))
    return u*u*(3-2*u)
  }
  // Approach from either side. The run itself stays frozen at touchdown.
  const face=p.x>center?-1:1
  const stop=center-face*13
  const approach=ease(.09,.86),turn=ease(1.23,1.98)
  const x=Math.round(p.x+(stop-p.x)*approach+face*13*turn)
  const actor={...p,x,face,walk:0,impact:0}
  const floating=-25+Math.round(2*Math.sin(t*3))
  if(age<.86){
    if(approach&&Math.abs(stop-p.x)>2)actor.walk=approach*.73
    else actor.impact=Math.max(0,.14-age)
    crown(c,center,p.y+floating)
    knight(c,actor,t)
    return
  }
  const reach=ease(.86,ceremony.take),raise=ease(ceremony.lift,2.93),place=ease(3.08,ceremony.crown)
  const release=ease(3.77,4.35),settle=ease(4,4.62)
  const lean=Math.round(3*reach*(1-turn))
  const bow=Math.round(3*raise*(1-settle))
  const y=Math.round(2*reach*(1-turn)+bow+settle*(Math.sin(t*2.7)-1)*.52)
  const head=y+Math.round(2*turn*(1-raise))
  // While held, both gauntlets share the crown's coordinate frame. Once
  // seated the band follows the visor, even during the final idle cycle.
  const cx=Math.round(13*(1-turn))
  const cy=Math.round(floating*(1-reach)+reach*(-17+4*turn)-25*raise+place*(6+head))
  const spread=3*Math.sin(release*Math.PI)
  c.save()
  c.translate(x,p.y)
  c.scale(face,1)
  box(c,'#231b38aa',-10,0,21,2)
  cape(c,actor,t,lean-4,y-15)
  for(const side of [-1,1]){
    const stride=Math.sin(Math.PI*turn)*side
    const foot=side*5+Math.round(stride*3)
    const step=Math.round(Math.max(0,stride)*3)
    limb(c,side*3,y-7,foot,-3-step)
    sprite(c,foot-3,-5-step,boot,palette)
  }
  sprite(c,lean-7,y-18,chest,palette)
  c.save()
  c.translate(lean,head)
  plume(c,actor,t)
  sprite(c,-4,-34,['..###.','.#rrr#','#gyyyg','#ggggg'],palette)
  sprite(c,-8,-31,turn<.56?helm:royalHelm,palette)
  c.restore()
  const hands=[]
  const hold=reach*(1-release)
  const overhead=raise*(1-release)
  for(const side of [-1,1]){
    const hx=Math.round(side*(8+spread)+cx*hold)
    const hy=Math.round((y-9)*(1-hold)+(cy+5)*hold)
    const shoulder=lean+side*5
    const shoulderY=y-13-Math.round(4*overhead)
    const elbow=Math.round((shoulder+hx)/2+side*(2+3*overhead))
    const elbowY=Math.round((shoulderY+hy)/2+3*(1-raise))
    limb(c,shoulder,shoulderY,elbow,elbowY)
    limb(c,elbow,elbowY,hx,hy)
    sprite(c,elbow-3,elbowY-2,['.####..','#laaw#.','#bllla#','#sbblb#','.####..'],palette)
    if(side<0){
      const dx=Math.round(hx+(elbow-hx)*hold)
      const dy=Math.round(hy+(elbowY-hy)*hold)
      sprite(c,dx-4,dy-4,guard,palette)
    }
    hands.push([hx,hy])
  }
  crown(c,cx,cy)
  for(const [i,[hx,hy]] of hands.entries()){
    if(i||hold>.48)sprite(c,hx-2,hy-2,fist,palette)
  }
  c.restore()
}
