import {solid} from './shape.js'
import {hoofbeat} from './gallop.js'
import {interiors,fadeTicks,completedAt,intoWell,atThreshold} from './interiors.js'
export const W=640, H=360, START=271, DT=1/120, CHARGE=0.625
// Replays and online opponents must use the same platform layout.
export const COURSE_VERSION=4
export const BREAK_TIME=1.15
export const RESTORE_TIME=BREAK_TIME+3
export const FALL_TIME=.28, RISE_TIME=.38
export const RESPAWN_TIME=2.35, RETURN_LAND=1.93
export const rescueTypes=['swallow','burrow','climb','horse']
// Hand contacts relative to the flag. The stone courses start 16 pixels
// below the lip, then repeat every 11 pixels. Finish with both hands on top.
export const grips=[
  {at:.11,x:-9,y:82},{at:.26,x:10,y:71},{at:.41,x:-10,y:60},
  {at:.56,x:9,y:49},{at:.73,x:-9,y:38},{at:.91,x:10,y:27},
  {at:1.10,x:-10,y:16},{at:1.30,x:9,y:0},{at:1.46,x:-9,y:0}
]
const standKeys=new Set(['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])
export function standUp(p,key){
  if(!p.down||p.rising||!standKeys.has(key))return false
  p.wake=true
  return true
}
// Left edge, altitude, width, material and optional horizontal travel.
const terraces = [
  // Kitchen: step in from the road, cross the furniture and leave by the balcony.
  [0,0,145,'gate'], [196,37,85,'tower'], [310,80,57,'table'],
  [215,126,69,'shelf'], [382,166,78,'cupboard'], [548,221,70,'balcony'],
  [417,275,72,'tiles'], [341,326,42,'ferry',20], [419,379,75,'balcony'],
  [539,420,49,'crack'], [78,467,408,'passage'], [27,563,40,'tower'],
  [91,600,66,'shelf'], [210,649,50,'shelf'],

  // Cross under the aqueduct, then bounce back onto its roof.
  [309,659,37,'shelf'], [359,709,42,'tower'],
  [209,781,134,'vault'], [401,833,32,'buttress'],
  [469,871,44,'balcony'], [557,917,63,'tower'],
  // Cross the forge from the east, turn at the hammer and climb back onto the roof.
  [358,974,157,'gallery'], [263,1030,48,'shelf'],
  [365,1082,141,'lintel'], [212,1113,42,'crack'], [99,1166,52,'tower'],

  // Falcons cross the gaps and the low bridge.
  [25,1222,46,'chimney'], [137,1280,54,'tiles'], [232,1337,46,'tiles'],
  [309,1365,30,'chimney'], [379,1428,50,'tiles'], [460,1480,39,'ferry',15],
  [530,1541,64,'shelf'], [384,1602,40,'tower'],
  [460,1716,34,'pier'], [354,1726,30,'buttress'],
  // The stairwell on the left opens onto the great gallery.
  [112,1786,174,'balcony'], [0,1817,50,'tiles'], [75,1884,565,'passage'],

  // Crosswind. A long jump with the wind, short steps against it.
  [534,1948,62,'shelf'], [389,2005,77,'shelf'], [534,2053,45,'shelf'],
  [401,2092,63,'ferry',10], [581,2154,44,'tower'],
  [489,2225,47,'tiles'], [422,2252,27,'isle'], [354,2278,23,'isle'],
  [259,2337,36,'pillar'], [154,2394,52,'tiles'], [63,2458,57,'tower'],

  // Walk between the gears, then double back above the clock arcade.
  [166,2516,142,'gallery'], [341,2569,39,'shelf'], [171,2605,122,'lintel'],
  [396,2647,40,'tower'], [329,2761,31,'pier'], [436,2771,29,'buttress'],
  [536,2833,59,'balcony'], [0,2892,484,'passage'], [58,2988,71,'balcony'],

  // Glacial ledges, separated by a few dry places to stop.
  [222,3014,55,'ice'], [116,3074,72,'balcony'], [23,3122,78,'balcony'],
  [173,3185,55,'ice'], [70,3245,58,'ice'], [208,3289,143,'shelf'],
  [401,3337,48,'ice'], [509,3404,39,'ice'], [579,3458,34,'tower'],
  [505,3531,47,'tiles'], [396,3595,25,'chimney'], [337,3624,25,'tiles'],
  [218,3684,64,'tower'],

  // The hanging gardens. Winged stones launch the knight across deep gaps.
  [107,3746,49,'tiles'], [29,3803,43,'spring'],
  [174,3930,57,'tower'], [47,3990,42,'ferry',17], [191,4034,180,'shelf'],
  [460,4076,35,'crack'], [559,4134,47,'spring'],
  [398,4266,52,'tower'], [291,4325,48,'tiles'], [206,4382,36,'crack'],
  [96,4441,42,'ferry',15], [21,4500,61,'balcony'],
  [151,4573,58,'shelf'], [64,4621,41,'spring'],
  [216,4756,40,'tower'], [149,4870,31,'pier'], [256,4880,29,'buttress'],
  [358,4943,52,'balcony'], [240,5003,44,'tiles'], [95,5065,61,'tower'],

  // The crystal gallery. Brake on the ice before turning back onto the roof.
  [201,5128,191,'gallery'], [443,5191,48,'ice'], [206,5242,172,'lintel'],
  [481,5314,31,'crack'], [555,5366,50,'spring'],
  [396,5499,48,'ice'], [285,5564,45,'ice'], [181,5623,39,'tiles'],
  [116,5653,32,'chimney'], [34,5712,51,'tower'],
  [173,5773,42,'ferry',19], [62,5837,39,'spring'],
  [214,5968,223,'shelf'], [500,6027,39,'crack'], [0,6080,453,'passage'],
  [47,6176,69,'tiles'], [150,6203,48,'ice'], [225,6265,88,'tower'],

  // Night watch. Falcons and crumbling steps between the spires.
  [138,6330,35,'crack'], [41,6394,42,'spring'],
  [188,6528,214,'gallery'], [435,6588,42,'shelf'], [197,6645,219,'lintel'],
  [504,6713,40,'tower'], [437,6827,31,'pier'], [544,6837,29,'buttress'],
  [422,6902,44,'tiles'], [325,6966,31,'crack'], [220,7030,40,'spring'],
  [67,7161,53,'tower'], [186,7224,45,'ferry',18],
  [76,7287,40,'crack'], [203,7352,190,'shelf'], [479,7405,28,'shelf'],
  [548,7436,38,'spring'], [384,7567,50,'tiles'], [314,7614,28,'chimney'],
  [218,7684,64,'tower'],

  // Final traverse: every foothold before the crown gives way.
  [114,7745,34,'crack'], [36,7799,27,'crack'], [144,7865,29,'crack'],
  [218,7895,18,'crack'], [321,7957,26,'crack'], [432,8020,24,'crack'],
  [492,8045,15,'crack'], [568,8090,22,'crack'], [466,8155,23,'crack'],
  [351,8224,20,'crack'], [291,8248,14,'crack'], [185,8316,21,'crack'],
  [60,8380,84,'crown']
]
export const platforms=terraces.map(([x,h,w,type,travel=0],id)=>{
  const dir=type==='buttress'?Math.sign(x-terraces[id-2][0]):
    type==='pier'?Math.sign(x-terraces[id-1][0]):undefined
  return solid({x,y:START-h,w,type,id,travel,dir})
})
// The top of each central buttress doubles as a landing. The two outside
// walls only deflect a jump and are not required landing spots.
const central=platforms.filter(s=>s.type==='buttress')
for(const wall of central){
  wall.base=wall.id-2
  wall.face=wall.dir>0?wall.x:wall.x+wall.w
  const pier=platforms[wall.base+1]
  if(pier.type==='pier'){
    wall.pair=pier.id
    pier.pair=wall.id
    pier.face=pier.dir>0?pier.x:pier.x+pier.w
  }
}
const outside=[11,66].map(base=>{
  const s=platforms[base],dir=s.x<W/2?-1:1
  const face=dir<0?s.x:s.x+s.w
  return solid({id:-base-1,base,dir,face,x:dir<0?0:face,y:s.y-124,w:dir<0?face:W-face,type:'buttress'})
})
export const walls=[...outside,...central]
for(const wall of walls){
  const base=platforms[wall.base]
  platforms[wall.base]=solid({...base,join:wall.dir})
}
// The second low passage faces into the wind. Its roof can catch a fall.
const windVault=solid({id:-45,x:369,y:START-2360,w:95,type:'vault',dir:-1})
export const terrain=[...platforms,...outside,windVault]
export const RADIUS=6, HEIGHT=30
const EPS=1e-6
const nearby=new Map(terrain.map(s=>[s,terrain.filter(o=>o!==s&&o.y<s.y&&o.y+o.depth>s.y-HEIGHT)]))
for(const {steps} of interiors)for(const s of steps)nearby.set(s,steps)
const airBands=new Map()
for(const s of terrain){
  for(let k=Math.floor((s.y-8)/64);k<=Math.floor((s.y+s.depth+HEIGHT+8)/64);k++){
    if(!airBands.has(k))airBands.set(k,[])
    airBands.get(k).push(s)
  }
}
function leftEdge(s,p){
  return s.travel?leftAt(s,p.elapsed):s.x
}
export function overlaps(p,s){
  const u=p.x-leftEdge(s,p),v=p.y-s.y
  return s.hull.some(r=>v>r.top+EPS&&v-HEIGHT<r.bottom-EPS&&
    u+RADIUS>r.left+EPS&&u-RADIUS<r.right-EPS)
}
export function wallSpeed(vx,normal,surfaceV=0,restitution=.94){
  return normal*Math.min(230,Math.max(58,Math.abs(vx-surfaceV)*restitution+normal*surfaceV))
}
function moveAcross(p,solids,previousX,prevTime,emit){
  for(const s of solids){
    if(p.y<=s.y||p.y-HEIGHT>=s.y+s.depth||missing(p,s))continue
    const x=leftEdge(s,p)
    const old=s.travel?leftAt(s,prevTime):x
    const relative=previousX-old
    let edge=null,normal=0
    for(const row of s.hull){
      if(p.y<=s.y+row.top+EPS||p.y-HEIGHT>=s.y+row.bottom-EPS)continue
      const l=row.left-RADIUS, r=row.right+RADIUS
      if(relative<=l+EPS&&p.x>x+l){
        edge=Math.min(edge??Infinity,x+l)
        normal=-1
      }else if(relative>=r-EPS&&p.x<x+r){
        edge=Math.max(edge??-Infinity,x+r)
        normal=1
      }
    }
    if(edge===null)continue
    p.x=edge
    if(p.on)continue
    const surfaceV=(x-old)/DT
    const restitution=s.type==='buttress' ? .94 : .8
    p.vx=wallSpeed(p.vx,normal,surfaceV,restitution)
    // Both strikes must be on the inward faces, in order, in one jump.
    const inward=normal===-s.dir
    const first=inward&&s.type==='buttress'&&s.pair&&p.vy<0&&p.power>0&&!p.strike
    const second=inward&&s.type==='pier'&&p.strike===s.pair
    if(first||second){
      p.strike=s.id
      p.struckAt=p.elapsed
      p.vx=normal*(first?196:149)
      p.vy=first?Math.min(p.vy,-312):-320
    }else p.strike=0
    p.face=normal
    p.recoil=.105
    emit(second?'double':'ricochet')
  }
}
function hitCeiling(p,solids,prev,emit){
  let bottom=-Infinity
  for(const s of solids){
    if(prev-HEIGHT<s.y||p.y-HEIGHT>=s.y+s.depth||missing(p,s))continue
    const u=p.x-leftEdge(s,p)
    if(u<=-RADIUS||u>=s.w+RADIUS)continue
    for(const row of s.hull){
      if(u+RADIUS<=row.left+EPS||u-RADIUS>=row.right-EPS)continue
      const y=s.y+row.bottom
      if(prev-HEIGHT>=y-EPS&&p.y-HEIGHT<y)bottom=Math.max(bottom,y)
    }
  }
  if(bottom===-Infinity)return
  p.y=bottom+HEIGHT
  p.strike=0
  p.vy=Math.max(68,-p.vy*.42)
  p.recoil=.10
  emit('ceiling')
}
export const summit=platforms.at(-1)
export const pennants=new Set([37,39,42,46,48])
export const flags=platforms.filter(s=>pennants.has(s.id)||s.id===0||s.id===8||s.id===57||
  (s.type==='tower'&&s.w>=50&&s.id>1))
export const meters=y=>Math.max(0,Math.round((START-y)/5))
export function heightOf(p){
  if(!p.inside)return meters(p.y)
  const {entry,exit,top,floor}=interiors[p.inside-1]
  const progress=Math.max(0,Math.min(1,(floor.y-p.y)/(floor.y-top.y)))
  return meters(platforms[entry].y+(platforms[exit].y-platforms[entry].y)*progress)
}
export function leftAt(s,time){
  return s.travel ? s.x+s.travel*Math.sin(time*(1.55+s.id*.009)+s.id) : s.x
}
export function breakAge(p,s){
  return p.elapsed-(p.cracks[s.id]??Infinity)
}
export function missing(p,s){
  const age=breakAge(p,s)
  return age>=BREAK_TIME && age<RESTORE_TIME
}
// The same paths drive rendering and collisions. A low pass can sweep a
// bridge, while higher birds leave room to wait under their flight path.
export const birds=[
  {height:1209,under:25,speed:122,phase:130},
  {height:1295,speed:-135,phase:410},
  {height:1406,under:29,speed:152,phase:0},
  {height:1523,under:31,speed:-156,phase:238},
  {height:2566,under:50,speed:-158,phase:50},
  {height:2876,under:56,speed:168,phase:472},
  {height:4350,under:80,speed:138,phase:235},
  {height:6560,under:112,speed:-142,phase:130},
  {height:7257,under:122,speed:154,phase:300}
]
export function birdAt(b,t){
  const u=(b.phase+t*Math.abs(b.speed))%(W+80)
  const x=b.speed>0?u-40:W+40-u
  let y=START-b.height+4*Math.sin(u*.024)
  // Dip under the next ledge instead of flying through the stone.
  if(b.under){
    const s=platforms[b.under]
    const distance=Math.max(0,Math.abs(x-s.x-s.w/2)-s.w/2-10)
    const blend=Math.max(0,1-distance/40)
    y+=Math.max(0,s.y+s.depth+11-y)*blend*blend*(3-2*blend)
  }
  return {x,y}
}
export function windAt(y){
  const h=START-y
  return Math.max(0,Math.min(1,(h-1884)/56,(2458-h)/56))
}
function checkBirds(p,emit){
  if(p.down||p.protectedTime>0)return
  for(const b of birds){
    if(Math.abs(START-p.y+HEIGHT/2-b.height)>65)continue
    const {x,y}=birdAt(b,p.elapsed)
    if(Math.abs(p.x-x)>15||Math.abs(p.y-HEIGHT/2-y)>HEIGHT/2+4)continue
    drop(p,Math.sign(b.speed)*147)
    p.vy=-104
    p.recoil=.18
    p.protectedTime=1
    p.locked=true
    emit('bird')
    return
  }
}
export function newRun(){
  return {x:105,y:START,vx:0,vy:0,face:1,on:platforms[0],charge:0,charging:false,
    inside:0,cleared:0,transition:0,passage:0,
    flying:false,assisted:false,slide:0,protectedTime:0,jumps:0,elapsed:0,impact:0,walk:0,won:false,peak:0,aimTime:0,
    locked:false,air:0,power:0,cracks:{},hard:false,recoil:0,fromY:START,down:false,rising:0,wake:false,
    groundedTime:0,deaths:0,fallX:0,rescue:null,respawning:0,strike:0,struckAt:-1}
}
export function teleport(p,s){
  if(s!==summit&&!flags.includes(s))return false
  const {elapsed,peak,jumps,deaths}=p
  const x=s.id===0?105:s.x+Math.floor(s.w/2)
  const next=platforms[s.id+1]
  Object.assign(p,newRun(),{x,y:s.y,on:s,fromY:s.y,elapsed,jumps,deaths,assisted:true,
    cleared:completedAt(s.id),
    face:next&&next.x<x?-1:1,peak:Math.max(peak,meters(s.y)),won:s===summit,protectedTime:1})
  return true
}
// The dungeon and the mountain use the same jump curve and timing.
export function charging(p,dir,hold){
  if(dir)p.face=dir
  if(hold&&!p.locked){
    p.charging=true
    p.aimTime=dir ? .075 : Math.max(0,p.aimTime-DT)
    p.charge=Math.min(1,p.charge+DT/CHARGE)
    if(p.charge<1-1e-8)return true
    p.charge=1
    p.locked=true
  }
  return false
}
export function fall(p){
  const gravity=Math.abs(p.vy)<52 ? 630 : p.vy<0 ? 920 : 1330
  p.vy=Math.min(610,p.vy+gravity*DT)
  p.y+=p.vy*DT
}
export function launch(p,dir,emit){
  // Use a continuous height curve, a faster descent and a brief float at the apex.
  p.fromY=p.y
  p.power=p.charge
  const boost=p.on.type==='spring'
  p.vy=-Math.sqrt(2*920*(10+(boost?140:70)*p.power**1.25))
  if(boost)emit('boost')
  p.vx=(dir||(p.aimTime>0?p.face:0))*(117+79*p.power)
  p.vx+=p.slide*.25
  p.slide=0
  p.jumps++
  p.charging=false
  p.charge=p.aimTime=p.air=p.impact=0
  p.on=null
  emit('jump')
}
function drop(p,speed){
  p.strike=0
  p.fromY=p.y
  p.down=p.wake=false
  p.rising=p.impact=0
  p.on=null
  p.power=p.charge=p.aimTime=p.air=0
  p.charging=false
  p.slide=0
  p.vx=speed
}
export function toggleFlight(p){
  if(p.won)return
  if(p.inside){
    const room=interiors[p.inside-1]
    p.x=room.x
    p.y=platforms[room.entry].y
    p.inside=0
  }
  p.transition=0
  p.passage=0
  p.respawning=0
  p.flying=!p.flying
  p.assisted=true
  drop(p,0)
  p.vy=p.walk=p.recoil=0
  p.hard=p.locked=false
  if(p.flying)return
  p.cleared=Math.max(p.cleared,interiors.filter(room=>p.y<=platforms[room.exit].y).length)
  // Free flight ignores stone. Restore gravity above any intersecting ledges.
  for(const s of terrain){
    if(!missing(p,s)&&overlaps(p,s))p.y=s.y
  }
  p.fromY=p.y
}
function fly(p,dir,vertical){
  const speed=240/Math.max(1,Math.hypot(dir,vertical))
  if(dir)p.face=dir
  p.vx=dir*speed
  p.vy=vertical*speed
  p.x=Math.max(RADIUS,Math.min(W-RADIUS,p.x+p.vx*DT))
  p.y=Math.max(summit.y-110,Math.min(H-10,p.y+p.vy*DT))
  p.air+=DT
}
function cross(p,room,emit){
  p.passage=room.id
  p.transition=fadeTicks
  p.charge=p.walk=p.aimTime=p.impact=p.recoil=p.vx=p.vy=p.slide=0
  p.charging=false
  emit('passage')
}
function changeSpace(p,emit){
  const room=interiors[p.passage-1]
  // On a return trip use the same portal as a one-way lift. Keep any
  // later passages open even when the player falls to a lower floor.
  const leaving=!!p.inside||p.cleared>=room.id
  const on=leaving?platforms[room.exit]:room.floor
  const x=leaving?on.x+Math.floor(on.w/2):room.start
  const falling=!leaving&&room.kind==='well'
  const next=leaving?platforms[room.exit+1]:room.steps[1]
  Object.assign(p,{inside:leaving?0:room.id,cleared:leaving?Math.max(p.cleared,room.id):p.cleared,
    x,y:falling?48:on.y,on:falling?null:on,fromY:on.y,face:next.x<x?-1:1,
    air:0,power:0,strike:0,hard:false,down:false,protectedTime:2,transition:-fadeTicks})
  if(leaving)p.peak=Math.max(p.peak,meters(p.y))
  emit(leaving?'emerge':'enter')
}
export function step(p,dir,hold,emit=()=>{},vertical=0,recordedRescue){
  if(p.won)return
  const prevTime=p.elapsed
  p.elapsed+=DT
  if(p.transition){
    p.locked=hold
    if(p.transition>0){
      if(--p.transition===0)changeSpace(p,emit)
    }else if(++p.transition===0)p.passage=0
    return
  }
  if(p.respawning>0){
    // Physics stays at the flag while the rescue plays. A held key must
    // be released before a fresh jump can begin.
    p.locked=hold
    const before=p.respawning
    p.respawning=before<=DT+EPS?0:before-DT
    const at=seconds=>before>RESPAWN_TIME-seconds&&p.respawning<=RESPAWN_TIME-seconds
    if(p.rescue==='swallow'){
      if(at(.36)||at(.75)||at(1.14)||at(1.53)||at(1.92))emit('wing')
    }else if(p.rescue==='burrow'){
      if(at(.29)||at(.64)||at(1.07))emit('dig')
    }else if(p.rescue==='horse'){
      if(hoofbeat(RESPAWN_TIME-before,RESPAWN_TIME-p.respawning))emit('hoof')
    }else if(grips.some(grip=>at(grip.at)))emit('grip')
    if(at(RETURN_LAND))emit('returnLand')
    return
  }
  if(p.flying)return fly(p,dir,vertical)
  p.protectedTime=Math.max(0,p.protectedTime-DT)
  p.recoil=Math.max(0,p.recoil-DT)
  const previousX=p.x
  const solids=p.inside?interiors[p.inside-1].steps:airBands.get(Math.floor(p.y/64))||[]
  for(const s of solids){
    // A broken slab cannot reform inside a falling player.
    if(s.type!=='crack')continue
    const age=breakAge(p,s)-RESTORE_TIME
    if(age>=0&&age<DT+EPS&&overlaps(p,s)){
      p.cracks={...p.cracks,[s.id]:p.cracks[s.id]+DT}
    }
  }
  if(!p.inside)checkBirds(p,emit)
  if(!hold)p.locked=false
  p.impact=Math.max(0,p.impact-DT)
  if(p.on){
    const s=p.on
    if(s.travel)p.x+=leftAt(s,p.elapsed)-leftAt(s,prevTime)
    if(s.travel)moveAcross(p,nearby.get(s),previousX,prevTime,emit)
    if(missing(p,s)){
      drop(p,0)
      emit('break')
    }else{
      if(p.down){
        if(hold)p.locked=true
        p.groundedTime+=DT
        if(p.groundedTime>=.75)p.wake=true
        if(p.wake&&p.impact===0){
          if(!p.rising)emit('rise')
          p.rising+=DT
          if(p.rising>=RISE_TIME){
            p.rising=0
            p.down=p.wake=p.hard=false
          }
        }
        return
      }
      // Drift persists through charging, including momentum from landing on ice.
      const ice=s.type==='ice'
      if(ice){
        const push=hold||p.charging?0:dir
        p.slide=Math.max(-108,Math.min(108,p.slide+push*315*DT))
        if(!push)p.slide=Math.sign(p.slide)*Math.max(0,Math.abs(p.slide)-83*DT)
      }
      const portal=atThreshold(p,dir,hold)
      if(portal)return cross(p,portal,emit)
      const drift=(p.inside?0:windAt(p.y)*10)+p.slide
      if(drift){
        p.x+=drift*DT
        moveAcross(p,nearby.get(s),previousX,prevTime,emit)
        const edge=leftAt(s,p.elapsed)
        if(p.x<=edge-RADIUS||p.x>=edge+s.w+RADIUS){
          drop(p,drift)
          return
        }
      }
      if(charging(p,dir,hold))return
      if(p.charging){
        launch(p,dir,emit)
      }else{
        const left=leftAt(s,p.elapsed)
        const speed=ice||p.impact>.10 ? 0 : dir*94
        p.x=Math.min(W-6,Math.max(6,p.x+speed*DT))
        moveAcross(p,nearby.get(s),previousX,prevTime,emit)
        p.walk=(speed||ice&&dir)?p.walk+DT:0
        if(p.x>left-RADIUS && p.x<left+s.w+RADIUS)return
        drop(p,dir*68)
      }
    }
  }
  p.air+=DT
  if(!p.inside)p.vx+=windAt(p.y)*85*DT
  p.x+=p.vx*DT
  moveAcross(p,solids,previousX,prevTime,emit)
  if(p.x<6||p.x>W-6){
    p.x=Math.max(6,Math.min(W-6,p.x))
    p.vx*=-.58
    p.face=Math.sign(p.vx)
    emit('bump')
  }
  const prev=p.y
  fall(p)
  if(p.vy<=0){
    hitCeiling(p,solids,prev,emit)
    return
  }
  if(intoWell(p,prev,platforms[interiors[0].entry]))return cross(p,interiors[0],emit)
  if(p.y>H+37){
    // Return to the flag in the same attempt, retaining time and progress.
    const {elapsed,peak,jumps,assisted,cracks,deaths,x,cleared}=p
    const rescue=recordedRescue??rescueTypes[Math.floor(Math.random()*rescueTypes.length)]
    Object.assign(p,newRun(),{elapsed,peak,jumps,assisted,cracks,cleared,locked:hold,
      deaths:deaths+1,fallX:x,rescue,respawning:RESPAWN_TIME})
    emit('respawn')
    return
  }
  for(const s of solids){
    if(prev>s.y||p.y<s.y||missing(p,s))continue
    const left=leftAt(s,p.elapsed)
    if(p.x<=left-RADIUS+EPS||p.x>=left+s.w+RADIUS-EPS)continue
    p.y=s.y
    p.on=s
    p.strike=0
    if(s.type==='crack'&&(breakAge(p,s)<0||breakAge(p,s)>=RESTORE_TIME)){
      p.cracks={...p.cracks,[s.id]:p.elapsed}
    }
    // A full jump back down one step can be very fast at touchdown.
    // Measure the drop from takeoff, independent of the arc's peak.
    const descent=p.y-p.fromY
    p.hard=s!==summit&&descent>(p.power?80:10)
    p.groundedTime=0
    p.down=p.hard
    p.impact=p.hard ? FALL_TIME : .14
    p.recoil=0
    p.slide=s.type==='ice'&&!p.hard?p.vx*.31:0
    p.walk=p.vx=p.vy=0
    const height=heightOf(p)
    const higher=height>p.peak
    p.peak=Math.max(p.peak,height)
    p.won=s===summit
    emit(p.won?'victory':p.down?'crash':higher?'higher':'land')
    break
  }
}

// These discoveries belong to a single climb and never affect collisions.
export function discover(p,dt,ring){
  if(p.on?.id===0&&p.x<48&&!p.cat){
    p.cat=true
    ring('secret')
  }
  if(p.moth)return
  const resting=p.on?.type==='spring'&&!p.charging&&!p.down&&!p.walk
  p.rest=resting?(p.rest||0)+dt:0
  if(p.rest>=3){
    p.moth=true
    ring('secret')
  }
}
