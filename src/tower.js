import {START,W,H,terrain,platforms,leftAt,missing,summit} from './climb.js'
import {box} from './stone.js'
import {shaft} from './stonework.js'
import {rooms} from './rooms.js'
import {curtainWall} from './castle.js'
import {wings,roomAt,roofY} from './architecture.js'
import {sealed} from './interiors.js'

const sections=[
  // Altitude, then the shadow, stone, highlight, metal and cloth.
  [0,0,'#342c43','#514256','#7d5964','#ad765e','#922f40'],
  [974,0,'#32273f','#523449','#815060','#c08469','#6e2137'],
  [2458,0,'#222344','#363762','#52577e','#9095bb','#354885'],
  [3746,0,'#192740','#2d4356','#46646c','#8c9680','#19605f'],
  [5065,0,'#252341','#393557','#625783','#a28fb5','#53396f'],
  [6300,0,'#241831','#402447','#694564','#b68280','#902854'],
  [7684,0,'#231929','#423048','#745165','#ca926d','#8f203d']
]
const palette=y=>sections.findLast(p=>START-y>=p[0])||sections[0]

// Bearings are specified in the same elevation as the curtain wall.
// A stack terminates in the course below it. A hoist hangs from a lintel.
const stacks=new Map([
  [0,-145],[5,193],[6,234],[16,754],[17,594],[18,773],
  [24,1085],[25,1152],[26,1216],[27,1216],[28,1356],[29,1343],
  [36,1772],[42,2109],[43,2140],[44,2140],[45,2140],
  [46,2138],[55,2809],[57,2880],[58,2880],[65,3380],[66,3120],
  [67,3403],[68,3402],[69,3401],[70,3402],[77,4119],[78,4114],[79,4114],
  [88,4925],[95,5338],[96,5356],[97,5356],[99,5600],[106,6076],[107,6076],
  [108,6076],[117,6871],[125,7406],[126,7459],[127,7459],[128,7459],[141,8349]
])
const hoists=new Map([
  [7,453],[8,453],[9,453],[47,2446],[59,3114],[71,3786],[80,4478],
  [81,4478],[89,5059],[98,5690],[109,6484],[110,6484],
  [118,7145],[119,7145]
])
const exterior=terrain.filter(s=>!roomAt(s)&&s.id>=0&&!s.unlock)
const exits=platforms.filter(s=>s.unlock&&!roomAt(s))
const moving=terrain.filter(s=>s.travel||s.type==='crack')
function bearing(s){
  const {left,right}=s.hull.at(-1)
  const u=s.x+Math.round((left+right)/2)
  const radius=Math.min(23,Math.max(7,Math.floor((right-left)/2)+1))
  return {u,radius}
}

// Each arcade is a staircase seen in section. The stone between two piers
// starts and ends on the inner faces of their shafts, below both landings.
function arcades(c,top,bottom,player){
  for(const ids of [[46,45,44,43],[69,68,67],[97,96],[106,107,108]]){
    for(let i=1;i<ids.length;i++){
      const a=platforms[ids[i-1]],z=platforms[ids[i]]
      if(player?(!a.unlock||sealed(player,a)):a.unlock)continue
      const y=Math.max(a.y+a.depth,z.y+z.depth)
      const foot=START-stacks.get(a.id)
      if(y>bottom||foot<top)continue
      const west=bearing(a),east=bearing(z)
      const x=west.u+west.radius,w=east.u-east.radius-x
      const rise=Math.min(foot-y-14,Math.floor(w*.65))
      const p=palette(y)
      for(let j=0;j<w;j++){
        const t=Math.abs((2*j+1)/w-1)
        const h=12+Math.round(rise*(1-Math.sqrt(1-t*t)))
        box(c,'#100d23',x+j,y,1,h)
        box(c,p[2],x+j,y+1,1,h-3)
        box(c,p[3],x+j,y+2,1,2)
        box(c,j%8?p[3]:'#141022',x+j,y+h-7,1,4)
      }
    }
  }
}
function supports(c,top,bottom,player){
  const b=(...args)=>box(c,...args)
  arcades(c,top,bottom,player)
  for(const s of player?exits:exterior){
    if(player&&(sealed(player,s)||s.y>bottom||s.y<top-100))continue
    const x=Math.round(s.x+s.w/2),y=s.y+6,p=palette(y)
    if(s.type==='passage')continue
    if(hoists.has(s.id)){
      const lintel=START-hoists.get(s.id)
      if(y<top-12||lintel>bottom)continue
      const half=Math.floor(s.w*.37)+s.travel
      for(const d of [-1,1]){
        const u=x+d*half
        b('#130f20',u-2,lintel,5,y-lintel+7)
        for(let v=lintel;v<y;v+=5){
          b('#77504a',u-1,v,3,3)
          b('#ad825a',u-1,v)
        }
        b('#121122',u-6,lintel-2,13,9)
        b('#7c5c53',u-4,lintel+1,9,3)
        b('#be8a53',u-1,lintel+2,3,2)
      }
      b('#110f20',x-half-4,y,2*half+8,7)
      b('#755047',x-half-3,y+1,2*half+6,3)
      if(s.travel)for(let k=x-half;k<x+half;k+=6)b('#282238',k,y+2,2,4)
      continue
    }
    const {u,radius}=bearing(s)
    if(s.type==='crack'){
      if(y>bottom||y+26<top)continue
      // Short projecting sockets remain in the wall when a tile falls away.
      for(let j=0;j<4;j++){
        const w=Math.max(2,Math.min(14,radius)-j*3)
        b('#130f20',u-w-1,y+4+j*5,w*2+2,6)
        b(p[3],u-w,y+5+j*5,w*2,2)
      }
      continue
    }
    const floor=stacks.get(s.id)
    if(floor===undefined)continue
    const roof=wings.find(a=>a.roof&&a.terraces.includes(s)&&u>=a.l&&u<=a.r)
    const base=roof?roofY(roof,u)+9:START-floor
    if(y>=base||y>bottom||base<top)continue
    const end=base-y
    // The pilaster has a full-width capital directly behind the landing,
    // a shaft, and a stepped plinth seated on the actual receiving course.
    b('#100e20',u-radius,y,radius*2,end)
    shaft(c,u-radius+1,y,radius*2-2,end,p)
    if(end>32){
      for(const [v,r] of [[y,radius+4],[base-10,radius+3],[base-5,radius+6]]){
        b('#100e1e',u-r,v,r*2,6)
        b(p[3],u-r+1,v+1,r*2-2,2)
        b(p[4],u-r+2,v+1,r*2-4)
        for(let x=u-r+4;x<u+r-3;x+=7)b(p[2],x,v+3,4,2)
      }
    }
  }
}

function strip(y){
  const c=document.createElement('canvas').getContext('2d')
  c.canvas.width=W
  c.canvas.height=H
  c.translate(0,-y)
  return c
}
function masonry(y){
  const rear=strip(y),front=strip(y)
  curtainWall(rear,y,y+H,palette)
  const motion=rooms(rear,front,y,y+H,palette)
  supports(front,y,y+H)
  // The same shadow covers the moving scenery and the stationary walls.
  box(front,'#09091f42',0,y,W,H)
  return {rear:rear.canvas,front:front.canvas,motion}
}

const cache=new Map()
let pending
// Prepare the next stretch while the player is still in the current one.
// The synchronous path also handles teleports and browsers without idle time.
function preload(next){
  if(!globalThis.requestIdleCallback||pending!==undefined||cache.has(next))return
  if(next>0||next<Math.floor((summit.y-START)/H)*H)return
  pending=requestIdleCallback(()=>{
    gallery(next)
    pending=undefined
  })
}
function gallery(y){
  if(!cache.has(y)){
    if(cache.size>=6)cache.delete(cache.keys().next().value)
    cache.set(y,masonry(y))
  }
  return cache.get(y)
}
export function drawTower(c,cam,p){
  const y=Math.floor(cam/H)*H
  const a=gallery(y),b=gallery(y+H)
  c.drawImage(a.rear,0,y)
  c.drawImage(b.rear,0,y+H)
  // A chamber can span two cached strips. Animate it just once, in
  // world coordinates, so a moving object never splits at their seam.
  for(const [room,paint] of a.motion)if(room.floor>=cam&&room.top<cam+H)paint(c,p.elapsed)
  for(const [room,paint] of b.motion)if(!a.motion.has(room)&&room.top<cam+H)paint(c,p.elapsed)
  // Exit supports depend on the local climb, never bake them into a strip.
  if(exits.some(s=>s.y>=cam-100&&s.y<=cam+H))supports(c,cam,cam+H,p)
  c.drawImage(a.front,0,y)
  c.drawImage(b.front,0,y+H)
  preload(p.vy>240?y+2*H:y-H)
  for(const s of moving){
    if(s.y<cam-60||s.y>cam+H||missing(p,s))continue
    const x=Math.round(leftAt(s,p.elapsed)+s.w/2)
    box(c,'#292035',x-4,s.y+3,8,14)
    box(c,'#a07053',x-3,s.y+13,6,3)
  }
}
