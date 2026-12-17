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

// Stepped cast edges and a strip of cold light on polished steel.
const steel=['#241932','#443351','#655374','#8991ad','#c1ccda','#ffecb6']
function steelPlate(c,x,y,w,h){
  box(c,ink,x+1,y,w-2,h)
  box(c,ink,x,y+1,w,h-2)
  box(c,steel[1],x+1,y+1,w-2,h-2)
  box(c,steel[2],x+1,y+2,w-4,h-5)
  box(c,steel[3],x+2,y+1,w-4,2)
  box(c,steel[4],x+2,y+1,w-5)
  box(c,steel[3],x+1,y+2,1,h-5)
  box(c,steel[5],x+2,y+1,Math.floor(w/4))
  box(c,brass,x+3,y+h-2,w-6)
  for(let i=0;i<Math.min(5,h-3);i++)box(c,'#d7eaff50',x+Math.floor(w*.45)-i,y+1+i,3)
}
function bolt(c,x,y){
  disk(c,ink,x,y,2)
  box(c,brass,x-1,y-1,3,3)
  box(c,gold,x-1,y-1,2,2)
  box(c,light,x-1,y-1)
}

export function smithTools(c,x,y){
  for(let i=0;i<4;i++){
    const u=x+i*26,v=y+21+(i%2)*6,w=[18,13,16,19][i]
    box(c,ink,u-3,y,7,v-y+4)
    box(c,'#884139',u-2,y,4,v-y+2)
    box(c,'#d68746',u-2,y+2,1,v-y)
    for(let j=6;j<16;j+=3)box(c,'#4b2734',u-2,y+j,4)
    bolt(c,u,y+1)
    steelPlate(c,u-Math.floor(w/2),v,w,i===1?12:9)
    if(i===2)for(let k=0;k<6;k++)box(c,steel[3],u+7+k,v+2,1,6-k)
    box(c,ink,u-2,v,5,9)
    box(c,brass,u-1,v+1,3,7)
    box(c,gold,u-1,v+2,1,5)
  }
}

function anvil(c,x,y){
  // Splayed feet, a concave waist and a tapered horn facing the furnace.
  for(let j=0;j<31;j++){
    const r=8+Math.round(11*((j-17)/15)**2)
    box(c,ink,x-r,y+j,2*r+1)
    box(c,steel[1],x-r+1,y+j,2*r-2)
    box(c,steel[2],x-r+2,y+j,r)
    box(c,steel[3],x-r+3,y+j,2)
    box(c,'#fe9858',x-r+1,y+j)
    if(j%7<4)box(c,steel[0],x+r-4,y+j,2)
  }
  for(let j=0;j<11;j++){
    const u=x-36+j*2
    box(c,ink,u,y+j,28-2*j)
    if(j>0)box(c,j<3?steel[4]:j<7?steel[2]:steel[1],u+1,y+j,26-2*j)
    box(c,gold,u+1,y+j,2)
  }
  steelPlate(c,x-17,y,43,11)
  steelPlate(c,x-17,y+27,35,7)
  steelPlate(c,x-23,y+31,47,8)
  for(const d of [-1,1]){
    bolt(c,x+d*16,y+35)
    box(c,ink,x+d*12-1,y+5,4,3)
  }
  box(c,ink,x-14,y-6,32,6)
  box(c,'#bb3929',x-13,y-5,30,5)
  box(c,'#ff7623',x-11,y-5,25,4)
  box(c,'#ffd342',x-10,y-5,20,2)
  box(c,'#fff8b6',x-7,y-5,13)
  box(c,'#ff903b',x-12,y+1,25)
}

// The hammer face touches the hot billet at y-5 on the sound's downbeat.
export function forge(c,w,h){
  const wheel={x:w-111,y:h-104,r:56,speed:-.24,phase:0}
  const turn=train(wheel,mesh(wheel,w-192,h-72,30))
  const x=154,y=h-47
  anvil(c,x,y)
  const head=tile(18,g=>{
    steelPlate(g,-10,-15,21,9)
    steelPlate(g,-16,-10,33,15)
    steelPlate(g,-13,2,27,7)
    for(const d of [-1,1]){
      box(g,ink,10*d-2,-10,5,15)
      box(g,brass,10*d-1,-9,3,13)
      box(g,gold,10*d-1,-9,1,10)
      bolt(g,10*d,-4)
    }
    disk(g,ink,0,-3,5)
    disk(g,brass,0,-3,4)
    disk(g,steel[0],0,-3,3)
    bolt(g,0,-3)
    box(g,'#ffbd69',-9,7,18)
  })
  return (c,t)=>{
    turn(c,t)
    const phase=t*hammerRate%1
    const lift=phase<.72?(1-Math.cos(phase/.72*Math.PI))/2:
      1-((phase-.72)/.28)**2
    const v=y-13-Math.round(41*lift)
    box(c,ink,x-7,70,15,v-70)
    box(c,'#733937',x-5,70,11,v-70)
    box(c,brass,x-4,70,5,v-70)
    box(c,gold,x-4,70,1,v-70)
    for(let k=v-17;k>74;k-=10)box(c,'#442237',x-5,k,11,2)
    for(const k of [73,103]){
      steelPlate(c,x-13,k,27,10)
      for(const d of [-1,1])bolt(c,x+8*d,k+5)
    }
    stamp(c,head,x,v)
    if(phase<.07)box(c,light,x-13,y-5,25,2)
    glow(c,x,y-6,43,'#ff6320',.18+.65*Math.max(0,1-phase*5))
    for(let i=0;i<17;i++){
      const age=phase*(2.5+i%6*.36)
      if(age>=1)continue
      const u=x+(i%2?-1:1)*age*(28+(i*13)%44)
      const v=y-7-4*age*(1-age)*(14+(i*7)%29)
      box(c,age<.4?'#ffe28d':'#fa7324',u,v,age<.3?3:1,2)
      if(age<.6)box(c,'#ffbd3e',u+(i%2?2:-2),v+1)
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
