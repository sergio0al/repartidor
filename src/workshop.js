import {box,line,disk,tile,stamp,glow} from './pixels.js'
import {train,mesh} from './clockwork.js'
import {hammerRate} from './acoustics.js'

const ink='#170f22',brass='#a8643f',gold='#ecaa59',light='#ffdf86'
const tau=Math.PI*2

// The yoke turns about its axle, the clapper lags behind the shell.
const bells=new Map()
function casting(s){
  if(bells.has(s))return bells.get(s)
  const image=tile(s+8,c=>{
    for(let j=0;j<=s;j++){
      const t=j/s,r=Math.round(s*(.29+.26*Math.sqrt(t)+.36*t**5)),v=j-s/2
      box(c,ink,-r-2,v,2*r+5,1)
      box(c,'#80402e',-r,v,2*r+1)
      box(c,'#be6c36',-r+2,v,r)
      box(c,'#eaa44f',-r+4,v,4)
      box(c,'#512632',r-7,v,6)
      box(c,'#9b5531',r-2,v,2)
      if([4,8,s-10,s-5,s].includes(j))box(c,gold,-r,v,2*r+1)
      if(j===9||j===s-4)box(c,'#5d2431',-r,v,2*r+1)
    }
    box(c,light,-2,-6,4,14)
    box(c,light,-6,-2,12,3)
    for(const u of [-12,12])disk(c,gold,u,1,2)
    box(c,ink,-Math.round(s*.88),s/2+1,Math.round(s*1.76),3)
  })
  bells.set(s,image)
  return image
}
export function belfry(x,y,s,index){
  const shell=casting(s)
  return (c,t)=>{
    const phase=t*(1.9+.22*index)+index*2.7
    const angle=Math.sin(phase)*(.13+.09*Math.sin(t*.47+index))
    const u=x+Math.sin(angle)*(s*1.5+5),v=y+Math.cos(angle)*(s*1.5+5)
    const clapper=u+Math.sin(phase-.9)*s*.36
    line(c,ink,x-3,y,u-3,v,7)
    line(c,gold,x-2,y,u-2,v,2)
    line(c,ink,u-1,v,clapper-1,v+s*.67,4)
    disk(c,ink,clapper,v+s*.66,5)
    disk(c,gold,clapper-1,v+s*.66,3)
    stamp(c,shell,u,v,-angle)
    const d=s*.76
    const lift=d*Math.sin(angle)
    line(c,ink,x-d-4,y+lift-3,x+d-4,y-lift-3,8)
    line(c,brass,x-d-2,y+lift-2,x+d-2,y-lift-2,5)
    disk(c,ink,x,y,6)
    disk(c,gold,x,y,3)
    const rope=x+Math.round(d),end=y+2*s+40-lift
    box(c,'#92543d',rope,y-lift,2,Math.round(end-y+lift))
    box(c,brass,rope-2,end,6,6)
    box(c,gold,rope-2,end,6,1)
  }
}

// Hammer, glowing billet and steel anvil share a single impact position.
export function forge(c,w,h){
  const wheel={x:w-111,y:h-104,r:56,speed:-.24,phase:0}
  const turn=train(wheel,mesh(wheel,w-192,h-72,30))
  const x=150,y=h-47
  for(let i=0;i<32;i++){
    const r=9+Math.round(9*(i/32)**2)
    box(c,ink,x-r,y+i,2*r)
    box(c,'#534253',x-r+2,y+i,r)
    box(c,'#94717a',x-r+3,y+i,2)
  }
  for(let j=0;j<12;j++){
    box(c,j<2?'#bb9184':'#41334b',x-24+j,y+j,54-j*2)
  }
  box(c,ink,x-21,y+30,42,8)
  box(c,brass,x-20,y+31,40,2)
  box(c,'#864137',x-12,y-5,30,5)
  box(c,'#f88636',x-10,y-5,23,3)
  return (c,t)=>{
    turn(c,t)
    const phase=t*hammerRate%1
    const lift=phase<.72?(1-Math.cos(phase/.72*Math.PI))/2:
      1-((phase-.72)/.28)**2
    const v=y-13-Math.round(41*lift)
    box(c,ink,x-7,71,14,v-71)
    box(c,'#72463b',x-5,71,10,v-71)
    box(c,brass,x-4,71,2,v-71)
    for(const k of [73,98]){
      box(c,ink,x-12,k,24,9)
      box(c,'#856055',x-11,k+1,22,4)
      box(c,gold,x-10,k+2,2,2)
    }
    box(c,ink,x-14,v-9,28,17)
    box(c,'#655167',x-12,v-8,24,14)
    box(c,'#a58177',x-11,v-7,20,3)
    box(c,'#46283a',x-12,v+1,24,4)
    glow(c,x,y-6,43,'#ff6320',.18+.65*Math.max(0,1-phase*5))
    for(let i=0;i<17;i++){
      const age=phase*(2.5+i%6*.36)
      if(age>=1)continue
      const u=x+(i%2?-1:1)*age*(28+(i*13)%44)
      const v=y-7-4*age*(1-age)*(14+(i*7)%29)
      box(c,age<.4?'#ffe28d':'#fa7324',u,v,age<.3?3:1,2)
    }
  }
}

let paddleWheel
function mill(){
  return tile(38,c=>{
    for(let i=0;i<12;i++){
      c.rotate(tau/12)
      box(c,ink,-3,3,7,30)
      box(c,'#804d42',-2,3,5,29)
      box(c,'#c98850',-2,3,1,29)
      box(c,ink,-6,26,13,10)
      box(c,'#466476',-5,27,11,7)
      box(c,'#819492',-5,27,11,2)
      box(c,'#243348',-5,32,11,2)
      box(c,'#c59962',-5,30,2,2)
      line(c,ink,-8,20,6,20,5)
      line(c,'#ae774c',-7,21,6,21,2)
    }
    for(const [r,color] of [[10,ink],[8,brass],[6,'#724139'],[4,ink],[2,gold]])disk(c,color,0,0,r)
  })
}

// Each stream falls on the right side of its paddle wheel. The last
// outlet empties into a raised trough above the main pool.
export function waterworks(c,h){
  const outlets=[]
  paddleWheel??=mill()
  for(let i=0;i<4;i++){
    const x=34+i*93,u=x+65,y=i%2?135:285
    const end=h-(i===3?96:12)
    const axle=y+(i%2?78:60)
    outlets.push({u,y,end,axle})
    box(c,ink,u-9,y-7,18,8)
    box(c,'#7c7c75',u-8,y-6,16,3)
    box(c,'#cd995d',u-7,y-6,14)
    box(c,'#163846',u-6,y,12,end-y)
    box(c,'#336378',u-4,y,5,end-y)
    box(c,'#195164',u-37,end,74,7)
    for(const d of [-1,1]){
      line(c,ink,u-24,axle,u-24+d*21,axle+40,7)
      line(c,'#583847',u-22,axle,u-22+d*21,axle+40,4)
      const bolt=u-21+d*21
      box(c,ink,bolt-7,axle+38,15,9)
      box(c,'#526175',bolt-6,axle+39,13,5)
      box(c,'#bc935d',bolt-1,axle+40,3,3)
    }
  }
  return (c,t)=>{
    for(const {u,y,end,axle} of outlets){
      for(let j=0;j<23;j++){
        const k=(t*1.5+j*.381+u*.44)%1
        const v=y+(end-y)*(.36*k+.64*k*k)
        const x=u+(j*7%11)-5
        box(c,j%4?'#54aec690':'#a4e7efb0',x,v,1,Math.min(end-Math.round(v),3+Math.floor(k*14)))
      }
      stamp(c,paddleWheel,u-21,axle,t*.54+u)
      for(let i=0;i<8;i++){
        const k=(t*2.7+i*.17)%1
        box(c,'#a7def3b0',u+(12+i*1.5)*k,axle-22+35*k*k-17*k,1,2)
      }
      for(let j=0;j<12;j++){
        const k=(t*1.8+j*.31+u)%1,d=j%2?1:-1
        box(c,'#99dcf5',u+d*k*(9+j),end-4*k*(1-k)*(4+j),2,2)
      }
      for(let i=0;i<5;i++){
        const k=(t*.67+i*.2)%1,r=Math.round(36*k)
        for(const d of [-1,1])box(c,i%2?'#489cb9':'#65c5cd',u+r*d-4,end+i,6+i)
      }
      glow(c,u,end-4,26,'#67deff',.26+.1*Math.sin(t*7+u))
    }
  }
}
