import {platforms,leftAt,H} from './climb.js'
import {knight} from './knight.js'
import {interiors,fadeTicks} from './interiors.js'
import {box,line,disk,glow} from './pixels.js'
import {archHead,ashlar,shaft} from './stonework.js'
import {drawPlatform} from './stone.js'
import {vault,chain} from './vaults.js'

const ink='#100d21',gold='#e59548',light='#fff39b'
const stone=[810,0,'#38334c','#62556a','#997b77','#f5cc94']

function chevron(c,x,y,side,t){
  y+=Math.round(Math.sin(4*t)*2)
  glow(c,x,y,15,'#ffb32a',.43)
  for(const d of [-1,1]){
    line(c,ink,x-1,y,x+d*6-1,y+side*5,3)
    line(c,gold,x,y,x+d*6,y+side*5,2)
    line(c,light,x,y,x+d*6,y+side*5)
  }
}

function well(c,x,y,t){
  // Twin posts, rope drum and a bucket on the far side of the opening.
  for(const u of [x-28,x+23]){
    box(c,ink,u-1,y-60,8,49)
    box(c,'#723b33',u,y-59,5,45)
    box(c,'#cf8252',u,y-57,1,39)
    for(const v of [-56,-33])ashlar(c,u-1,y+v,8,5,stone)
  }
  box(c,ink,x-35,y-55,71,7)
  box(c,'#af5a38',x-34,y-54,69,4)
  box(c,'#f9b864',x-32,y-54,65)
  for(let i=0;i<9;i++){
    line(c,'#402334',x-21+i*2,y-55,x-19+i*2,y-48,2)
    line(c,'#f3aa58',x-21+i*2,y-55,x-19+i*2,y-48)
  }
  const u=x-15+Math.round(Math.sin(t*1.6)*2)
  line(c,gold,x-15,y-49,u,y-32)
  for(const j of [0,1,2])box(c,[ink,'#975038','#e1a055'][j],u-6+j,y-34+j,13-j*2,11-2*j)
  for(let i=-4;i<5;i+=3)box(c,'#683636',u+i,y-32,1,7)
  for(const i of [-33,-27])box(c,'#948898',u-5,y+i,11,2)
  disk(c,ink,x+33,y-51,5)
  disk(c,gold,x+33,y-51,3)
  box(c,'#d78445',x+33,y-51,2,10)
  box(c,'#ffdb85',x+33,y-43,6,3)
  for(let i=0;i<2;i++){
    for(let j=0;j<5;j++)ashlar(c,x-30+j*12,y-14+i*7,12,7,stone,i===j%2)
  }
  for(let i=-2;i<=2;i++)ashlar(c,x+i*14-7,y-20,14,8,stone,true)
  box(c,ink,x-28,y-22,56,4)
  box(c,'#51ffdf',x-26,y-19,52)
  for(const u of [x-29,x+25]){
    for(let i=0;i<4;i++){
      box(c,'#1d4e4c',u+i%2*4,y-15+i*4,5,4)
      box(c,'#7eb75b',u+i%2*4,y-15+i*4,3,2)
    }
  }
  glow(c,x,y-19,38,'#1cead7',.5)
  for(let i=0;i<12;i++){
    const age=(i/12+t*.51)%1
    box(c,'#bcfffa',x-21+i*17%43,y-20-age*19,1,2)
  }
}

export function wellDescent(c,p,t){
  const well=interiors[0],y=platforms[well.entry].y
  const phase=1-p.transition/fadeTicks
  c.save()
  c.beginPath()
  c.rect(well.x-45,y-97,90,79)
  c.clip()
  knight(c,{...p,x:p.x+(well.x-p.x)*phase,y:y-18+47*phase,vy:270},t)
  c.restore()
}

function doorway(c,x,y,open,color){
  const v=y-37
  disk(c,ink,x,v,24)
  box(c,ink,x-24,v,49,37)
  c.drawImage(archHead(26,stone),x-26,v-26)
  disk(c,color,x,v,18)
  box(c,color,x-18,v,37,37)
  if(open){
    glow(c,x,y-22,51,color,.38*open)
    for(let i=0;i<9;i++){
      const shade=i<3?'#1e2136c9':i<6?'#38264b99':'#542e534a'
      box(c,shade,x-18,y-3-i*3,37,3)
      box(c,'#ffe9b192',x-18,y-3-i*3,37)
      for(const d of [-1,1])box(c,'#201829a8',x+d*(17-i)-1,y-3-i*3,3,3)
    }
    glow(c,x,y-32,21,'#fffed4',.8*open)
    for(let i=-16;i<=16;i+=4)box(c,'#ffffea55',x+i,v,1,7+Math.round(6*Math.cos(i)))
  }
  for(const d of [-1,1]){
    const u=x+(d<0?-26:19)
    shaft(c,u,v,8,37,stone)
    for(const j of [0,31])ashlar(c,u-2,v+j,12,6,stone,true)
    const width=Math.round((1-open)*19)
    for(let i=0;i<width;i++){
      const rise=Math.floor(Math.sqrt(361-(19-i)**2))
      const k=x+d*(18-i)
      box(c,i%5===0?'#281429':i%5===1?'#bf6740':'#793235',k,v-rise,1,y-v+rise)
    }
    if(width>4){
      for(const j of [-3,21,30]){
        const k=d<0?x-18:x+19-width
        box(c,ink,k,v+j,width,5)
        box(c,'#ad6241',k,v+j+1,width,2)
        for(let i=2;i<width;i+=5)box(c,light,k+i,v+j+1)
      }
      const handle=x+d*(23-width)
      disk(c,ink,handle,v+12,4)
      disk(c,gold,handle,v+12,3)
      disk(c,'#572238',handle,v+12,1)
      box(c,light,handle-1,v+10,2)
    }
  }
  for(let i=-5;i<=5;i++){
    const w=6-Math.abs(i)
    box(c,gold,x-w,y-60+i,w*2+1)
    if(w>2)box(c,color,x-w+2,y-60+i,w*2-3)
  }
}

function mirror(c,x,y,p){
  const t=p.elapsed
  const near=Math.abs(p.x-x)<23&&Math.abs(p.y-y)<4
  glow(c,x,y-34,64,'#9952fd',.54)
  for(let j=-33;j<=33;j++){
    const w=Math.round(23*Math.sqrt(1-(j/33)**2))
    for(const [k,col] of [[4,ink],[3,'#975537'],[2,'#ffd688'],[1,'#73354f'],[0,'#392163'],[-2,'#9357c0'],[-3,'#272557']]){
      if(w+k>=0)box(c,col,x-w-k,y-36+j,2*(w+k)+1)
    }
  }
  c.save()
  c.beginPath()
  c.ellipse(x,y-36,20,30,0,0,Math.PI*2)
  c.clip()
  glow(c,x,y-30,39,'#b363ff',near ? .72 : .36)
  if(Math.abs(p.x-x)<48&&Math.abs(p.y-y)<18){
    c.globalAlpha=.6
    knight(c,{...p,x:2*x-p.x,y:y-14,face:-p.face},t)
    c.globalAlpha=1
  }
  for(const j of [0,6,7,23])line(c,'#d3d4ff87',x-26,y-18+j,x+26,y-80+j,2)
  c.restore()
  for(const d of [-1,1]){
    line(c,gold,x+d*24,y-37,x+d*18,y-2,3)
    disk(c,ink,x+d*24,y-36,5)
    disk(c,gold,x+d*24,y-36,4)
    disk(c,'#ffadff',x+d*24,y-36,2)
  }
  ashlar(c,x-25,y-5,50,5,stone,true)
  if(near)glow(c,x,y-24,65,'#efcafb',Math.min(1,p.charge*1.8))
}

export function drawEntrances(c,p,cam){
  for(const room of interiors){
    const {x,id,kind,entry,color}=room,y=platforms[entry].y
    const landing=platforms[room.exit]
    if(landing.y>=cam&&landing.y-80<=cam+H){
      const u=landing.x+Math.floor(landing.w/2),v=landing.y
      const arriving=p.passage===id&&p.transition<0
      doorway(c,u,v,p.cleared>=id?1:0,color)
      glow(c,u,v-60,18,color,.46+.1*Math.sin(p.elapsed*3))
      if(arriving)glow(c,u,v-21,55,color,-p.transition/fadeTicks)
    }
    if(y<cam||y-100>cam+H)continue
    if(kind==='well')well(c,x,y,p.elapsed)
    if(kind==='door'){
      const open=p.on?.id===entry?Math.min(1,Math.max(0,(86-Math.abs(p.x-x))/64)):0
      doorway(c,x,y,open,color)
    }
    if(kind==='mirror')mirror(c,x,y,p)
    glow(c,x,y-77,19,color,.6)
    chevron(c,x,y-78,-1,p.elapsed)
  }
}

export function drawInterior(c,p){
  const room=interiors[p.inside-1],t=p.elapsed
  vault(c,room,t)
  doorway(c,room.end,room.top.y,1,room.color)
  chevron(c,room.end,room.top.y-44,1,t)
  for(const s of room.steps.slice(1)){
    const x=Math.round(leftAt(s,t))
    if(s.travel){
      for(const u of [x+6,x+s.w-7])chain(c,u,0,s.y)
    }else if(s.type==='shelf'){
      for(const u of [x+7,x+s.w-12]){
        for(let j=0;j<3;j++)ashlar(c,u+j*2-5,s.y+11+j*5,16-j*4,6,stone)
      }
    }
    drawPlatform(c,s,p)
  }
}
