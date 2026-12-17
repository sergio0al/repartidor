import {box,disk,glow,line} from './pixels.js'
import {archHead,shaft} from './stonework.js'

const ink='#100e23',bronze='#a86243',gold='#ecaa62',lit='#ffdf98'
const colors={
  foundry:['#492737','#ff8239','#ffdef0'],
  clock:['#28213a','#e99a46','#ffe696'],
  archive:['#22254c','#69cce3','#dbffff'],
  stars:['#371e43','#d488db','#ffddaa']
}

// Keep the knight in front of the piers. The two solid decks alone set
// the headroom; the end of the upper one is the lip to jump around.
export function coveredWalk(c,floor,turn,roof,room,p){
  const {kind}=room
  const [stone,fire,shine]=colors[kind]
  const y=roof.y+roof.depth,h=floor.y-y
  const l=Math.max(floor.x,roof.x)+6,r=Math.min(floor.x+floor.w,roof.x+roof.w)-6
  const bays=Math.max(2,Math.round((r-l)/64))
  const b=(...args)=>box(c,...args)
  c.save()
  c.translate(0,y)
  b('#08082095',l,0,r-l,h)
  for(let i=0;i<bays;i++){
    const x=l+Math.round(i*(r-l)/bays),end=l+Math.round((i+1)*(r-l)/bays)
    const mid=Math.floor((x+end)/2),radius=mid-x
    // Stepped ashlar spandrels above a recessed arch.
    for(let k=-radius;k<=radius;k++){
      const v=radius-Math.floor(Math.sqrt(radius*radius-k*k))
      b(ink,mid+k,0,1,v+4)
      b(stone,mid+k,0,1,v)
      if(v>6&&k%6===0)b(p[4],mid+k,2,1,v-5)
    }
    c.drawImage(archHead(radius,p),mid-radius,2)
    for(const d of [-1,1]){
      const u=mid+d*(radius-10)
      b('#0c0b21ab',u-2,radius,5,h-radius)
      if(kind==='foundry'){
        line(c,ink,u-1,radius+4,mid-1,h-7,4)
        line(c,'#804436',u,radius+5,mid,h-7,2)
      }else if(kind==='archive'){
        for(let j=radius+5;j<h-10;j+=14){
          b('#221831',u-5,j,12,12)
          for(let k=0;k<3;k++){
            const v=j+(k+i)%3
            b(['#544467','#86515b','#315572'][k],u-4+k*3,v,2,10)
            b('#cb996a',u-4+k*3,v+2,2)
          }
          b('#995640',u-6,j+12,14,2)
        }
      }else if(kind==='stars'){
        line(c,'#997293',u,radius,mid,h-9)
        line(c,'#745685',mid,radius,u,h-9)
      }
    }
    // Each bay has its own hanging light or a small brass dial.
    const v=Math.floor(radius*.8)+7
    b(ink,mid-1,1,3,v)
    for(let j=2;j<v;j+=4)b(bronze,mid,j,1,3)
    if(kind==='clock'){
      for(const [size,col] of [[11,ink],[10,bronze],[8,gold],[7,ink]])disk(c,col,mid,v,size)
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6
        b(j%3?bronze:lit,mid+6*Math.cos(a),v+6*Math.sin(a))
      }
      line(c,lit,mid,v,mid+4-i*8,v-3)
      line(c,gold,mid,v,mid-2,v-4)
      b(lit,mid,v)
    }else{
      for(let j=-8;j<=8;j++){
        const n=Math.min(5,9-Math.abs(j))
        b(ink,mid-n,v+j,n*2+1)
        b(Math.abs(j)>4?bronze:fire,mid-n+1,v+j,n*2-1)
        if(Math.abs(j)<5)b(shine,mid-2,v+j,2)
      }
      b(bronze,mid+2,v-5,1,11)
      b(gold,mid-5,v-5,11)
    }
    glow(c,mid,v,29,fire,.34)
  }
  for(let i=0;i<=bays;i++){
    const x=l+Math.round(i*(r-l)/bays)
    const v=Math.floor((r-l)/bays/2)
    if(i===0||i===bays){
      const base=room.top+room.sill(x-room.l)-y
      if(base>h+floor.depth){
        shaft(c,x-6,h+floor.depth,13,base-h-floor.depth,p)
        b(ink,x-9,base-6,19,6)
        b(p[3],x-8,base-5,17,3)
        b(bronze,x-7,base-5,15)
      }
    }
    b(ink,x-6,v,13,h-v)
    shaft(c,x-4,v,9,h-v,p)
    for(const j of [v-2,h-7]){
      b(ink,x-8,j,17,7)
      b(p[3],x-7,j+1,15,4)
      b(p[4],x-7,j+1,15)
      b(bronze,x-5,j+4,11)
      for(const d of [-4,0,4])b(gold,x+d,j+3)
    }
    b(ink,x-4,2,9,10)
    b(bronze,x-3,3,7,7)
    b(ink,x-2,4,5,5)
    b(fire,x-1,5,3,3)
    b(shine,x-1,5)
  }
  b('#0a091c88',l,0,r-l,3)
  b('#0a091c66',l,h-6,r-l,6)
  // Follow the lit chevron to the open side of the upper deck.
  const dir=Math.sign(turn.x-floor.x)
  const exit=dir>0?r:l
  for(let i=-3;i<=3;i++)b(gold,exit-dir*Math.abs(i),h-21+i,2,1)
  c.restore()
}
