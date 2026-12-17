import {W,H} from './climb.js'
import {seed} from './stone.js'
import {box,line,disk,glow} from './pixels.js'
import {ashlar,archHead,shaft} from './stonework.js'

const ink='#0b0c1d'
const colors={
  well:[821,0,'#1c2b40','#31445a','#51707c','#76b9ad'],
  door:[822,0,'#342230','#583442','#8e5547','#dd9861'],
  mirror:[823,0,'#22203e','#3e345c','#665078','#b598d2']
}
export function chain(c,x,y,end){
  box(c,ink,x-2,y,5,end-y)
  for(let i=y;i<end;i+=6){
    box(c,'#7f5860',x-1,i,3,4)
    box(c,'#edb573',x-1,i,2)
    box(c,ink,x,i+1,1,2)
    box(c,'#ae7162',x,i+4,1,2)
  }
}
function stonewall(c,p,start,end){
  for(let j=start;j<end;j+=10){
    for(let i=(j-start)%20?-12:0;i<W;i+=24)ashlar(c,i,j,24,10,p,(i+j)%7===0)
  }
}
function pillar(c,x,y,h,p){
  shaft(c,x-11,y,22,h,p)
  for(const off of [0,6,h-12,h-6]){
    const w=off===0||off===h-6?34:28
    ashlar(c,x-w/2,y+off,w,6,p,true)
  }
}
function arch(c,x,y,r,bottom,p,fill){
  disk(c,fill,x,y,r)
  box(c,fill,x-r,y,r*2+1,bottom-y)
  c.drawImage(archHead(r,p),x-r,y-r)
  for(const d of [-1,1])pillar(c,x+d*r,y,bottom-y,p)
}
function jewel(c,x,y,r,h,light,face,dark){
  for(let i=-h;i<=h;i++){
    const w=Math.round(r*(1-Math.abs(i)/h))
    box(c,dark,x-w,y+i,2*w+1)
    box(c,i<0?light:face,x-w,y+i,w+1)
    box(c,i<0?face:dark,x+1,y+i,w)
    box(c,light,x-w,y+i)
    if(r>10){
      box(c,'#ffffff3b',x-Math.floor(w*.4),y+i,Math.floor(w*.15))
      box(c,'#0e16304d',x+Math.round(w*.64),y+i,Math.floor(w*.23))
      if(i<0)box(c,'#ffffff70',x,y+i)
      if(i%13===0&&w>7)box(c,'#f3deff7a',x-w+2,y+i,3)
    }
  }
}
function cistern(c,p,rand){
  for(let i=0;i<5;i++){
    const x=64+128*i
    arch(c,x,192,64,318,p,'#0e2032')
    arch(c,x,222,39,318,p,'#071424')
    glow(c,x,280,100,'#168e9b',.5)
    for(let j=0;j<20;j++){
      const u=x-36+rand(72)
      box(c,'#25505e',u,264+rand(49),rand(9)+2)
    }
  }
  for(let i=0;i<3;i++){
    const x=107+213*i
    c.drawImage(archHead(105,p),x-105,37)
    pillar(c,x-106,142,176,p)
    for(let j=0;j<53;j++){
      const dx=rand(188)-94
      const u=x+dx,v=144-Math.sqrt(105**2-dx**2),len=rand(62)
      box(c,'#1c4b42',u,v,1,len)
      for(let k=0;k<len;k+=5)box(c,rand(3)?'#276451':'#579466',u-rand(3),v+k,3,2)
    }
  }
  for(let i=0;i<64;i++){
    const u=rand(W),h=rand(35)
    for(let j=0;j<h;j++)box(c,p[2],u+j*.15,j,Math.ceil((h-j)*.32))
  }
  // The knight drops through the same shaft as the rope and the bucket.
  box(c,ink,39,0,78,40)
  for(const u of [26,113])pillar(c,u,-15,64,p)
  for(let j=0;j<240;j++)box(c,'#7efcff13',40-j*.18,39+j,77+Math.floor(j*.36))
  chain(c,51,0,138)
  box(c,ink,41,134,21,18)
  for(let i=0;i<4;i++)box(c,'#78524a',43+4*i,135,3,15)
  for(const v of [136,147])box(c,'#adaa82',41,v,21,2)
  for(const x of [70,293,562]){
    const y=x===293?108:159
    for(let i=0;i<11;i++){
      const u=x+i*3
      const v=y+rand(60)
      box(c,'#1c5d7869',u,v,rand(3)+1,310-v)
      box(c,'#4297a248',u,v,1,310-v)
    }
    glow(c,x+12,296,62,'#41f1cf',.4)
  }
  for(let i=0;i<68;i++){
    const x=rand(W),v=293+rand(23)
    for(let j=0;j<5;j++){
      const u=x+rand(14)
      line(c,'#275757',u,318,u+j-2,v)
      box(c,'#529570',u+j-3,v,3,2)
    }
  }
}
function water(c,t){
  for(let i=0;i<34;i++){
    const x=[70,293,562][i%3]+(i*7)%29,v=198+(i*59+t*72)%109
    box(c,'#59e5f67c',x,v,1,5)
    box(c,'#83ebd7',x,305+Math.sin(t*5+i)*2,3)
  }
  for(let i=0;i<6;i++){
    const u=94+(i*137)%476
    const v=(t*.84+i*.43)%1
    if(v<.8)box(c,'#6aecde',u,48+419*v*v,1,4)
    else{
      const r=Math.floor((v-.8)*72)
      box(c,'#8dcfd0',u-r,311,r*2)
    }
  }
  for(let i=0;i<100;i++){
    const x=i*171%640+Math.sin(2*t+i)*4
    box(c,i%5?'#14768c':'#76ead6',x,289+i*19%29,3+i%15)
  }
  for(const x of [65,194,327,480,598])glow(c,x,308,105,'#10c6ca',.25+.07*Math.sin(t*2+x))
}
function treasure(c,p,rand){
  for(const x of [80,240,400,560]){
    arch(c,x,124,80,318,p,'#1b1122')
    arch(c,x,134,58,318,p,'#2c1622')
    box(c,ink,x-41,96,83,6)
    box(c,'#b67a46',x-40,97,81,2)
    for(let i=-32;i<=32;i++){
      const h=136-Math.abs(i),v=99+h
      box(c,Math.abs(i)>28?'#c37837':Math.cos(i*.32)>.25?'#802032':'#5c172d',x+i,100,1,h)
      box(c,'#eeaa4f',x+i,v-4,1,3)
      box(c,'#402032',x+i,v-1,1,3+i%3)
    }
    for(const d of [-1,1]){
      line(c,'#efaa56',x,135,x+d*19,157,2)
      line(c,'#efaa56',x+d*19,157,x,182,2)
      line(c,'#bb6533',x,128,x+d*23,154)
      line(c,'#bb6533',x+d*23,160,x,189)
      for(let j=0;j<12;j++){
        box(c,'#f19741',x+d*28,105+j*8,2,2)
        box(c,'#ffb45c',x+d*28,106+j*8)
      }
      for(let j=0;j<3;j++){
        box(c,'#351327',x+d*(8+9*j)-2,94,5,16)
        box(c,'#a04b38',x+d*(8+9*j)-1,95,3,12)
        box(c,'#ffce5e',x+d*(8+9*j),104)
      }
    }
    for(let i=0;i<117;i++)box(c,'#ff916626',x-24+rand(48),111+rand(89),rand(4)+1)
    jewel(c,x,157,7,14,'#ffe690','#d68034','#a34725')
  }
  for(let i=0;i<2;i++)stonewall(c,p,i*15,i*15+10)
  for(let i=0;i<9;i++){
    const x=i*80
    const high=rand(36)+10
    for(let d=-65;d<=65;d++){
      const h=Math.round(high*(1-Math.abs(d)/65))+rand(6)
      box(c,'#6d3525',x+d,318-h,1,h)
      for(let j=0;j<h;j+=3){
        const k=rand(4)
        box(c,['#ffd267','#9a4f26','#d8842f','#622330'][k],x+d,318-h+j,2)
      }
    }
  }
  for(const x of [59,141,324,484]){
    box(c,ink,x-23,285,46,32)
    box(c,'#7b3731',x-21,287,42,28)
    for(let j=282;j<296;j++){
      const w=Math.min(21,14+j-282)
      box(c,ink,x-w-1,j,2*w+2)
      box(c,j<285?'#dd8546':j<289?'#a15133':'#79332b',x-w,j+1,2*w)
    }
    for(let j=0;j<32;j++)box(c,'#34132499',x+rand(34)-18,287+rand(26),1+rand(5))
    for(const j of [287,295,312])box(c,'#e1a34b',x-20,j,40,2)
    box(c,ink,x-22,298,44,2)
    for(const i of [-17,13]){
      box(c,ink,x+i-1,285,7,30)
      box(c,'#975026',x+i,284,5,31)
      box(c,'#fabc5c',x+i,284,2,30)
      for(const j of [286,294,302,311]){
        box(c,'#482034',x+i+1,j,3,3)
        box(c,'#ffe898',x+i+1,j,2,2)
      }
    }
    box(c,ink,x-5,295,11,12)
    box(c,'#ffc252',x-4,296,9,10)
    disk(c,ink,x,299,2)
    box(c,ink,x-1,300,3,4)
    for(let i=0;i<24;i++){
      const u=x+rand(46)-24,v=312+rand(5)
      box(c,'#c57622',u,v,4,2)
      box(c,'#ffd85d',u,v,3)
    }
    glow(c,x,303,56,'#ffa633',.32)
  }
}
function flames(c,t){
  for(let i=0;i<16;i++){
    const r=Math.round(2*Math.sin(3*t+i))
    if(r<1)continue
    const x=22+(i*53)%595,y=303+(i*7)%13
    box(c,'#ffe98e',x-r,y,r*2+1)
    box(c,'#fff5b9',x,y-r,1,2*r+1)
  }
  for(const x of [39,160,320,480,601]){
    const y=x===39||x===601?211:138
    const flicker=Math.sin(t*8+x)
    glow(c,x,y,102,'#fb651a',.47+flicker*.05)
    for(let i=0;i<8;i++){
      const h=10+Math.round(4*Math.sin(t*10+i+x))
      box(c,i%2?'#ff8b22':'#ffd248',x+i-4,y-h,2,h)
      box(c,'#fff6a3',x+i-4,y-4,1,5)
    }
    for(let i=0;i<6;i++){
      const k=(i*.67+t*.67)%1
      box(c,'#ffb13c',x+Math.sin(k*7+i)*8,y-10-28*k,1,2)
    }
    box(c,ink,x-4,y+2,9,19)
    box(c,'#b47237',x-2,y+1,3,19)
    box(c,ink,x-9,y,18,6)
    box(c,'#e69b45',x-8,y+1,16,2)
    for(const j of [3,6,9,17]){
      const w=j===17?4:9-Math.floor(j*.65)
      box(c,'#793d33',x-w,y+j,2*w,3)
      box(c,'#e19853',x-w,y+j,2*w)
      box(c,'#fff1a7',x-w+1,y+j,2)
    }
  }
}
function crypt(c,p,rand){
  for(const [x,r,y] of [[73,65,161],[567,65,161],[320,181,206]]){
    arch(c,x,y,r,318,p,'#13122e')
    glow(c,x,y,Math.round(r*.94),'#4641aa',.43)
    for(let i=0;i<r*2;i++){
      const u=rand(r*2)-r,v=rand(r*2)-r
      if(u*u+v*v<(r-13)**2)box(c,i%5?'#7766bc':'#c3c0fb',x+u,y+v)
    }
  }
  for(const x of [73,224,416,567]){
    const y=x===73||x===567?205:184
    glow(c,x,y,74,'#853bfe',.38)
    jewel(c,x,y,35,86,'#7262a8','#3d387c','#27285f')
    jewel(c,x,y,31,76,'#2e2553','#26214b','#121531')
    jewel(c,x,y,13,35,'#9b95ed','#433a92','#272653')
  }
  for(let j=0;j<2;j++){
    const n=j?11:8
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n,b=(i+1)*Math.PI*2/n,r=j?91:134
      const x=320+Math.cos(a)*r,y=180+Math.sin(a)*r
      line(c,'#564373',x,y,320+Math.cos(b)*r,180+Math.sin(b)*r)
      disk(c,'#c4858e',x,y,2)
    }
  }
  for(let i=0;i<60;i++){
    const x=rand(W),h=rand(25)+6
    jewel(c,x,318,Math.round(h*.3),h,'#7967bc','#473880','#212045')
  }
  for(let i=0;i<140;i++){
    const x=rand(W),y=311+rand(7)
    box(c,'#46367b',x,y,4+rand(14),318-y)
    box(c,'#a790d3',x,y,3)
  }
}
function reflections(c,t){
  const y=179+Math.sin(t*1.6)*6
  glow(c,320,y,86,'#be4dff',.4)
  jewel(c,320,y,25,53,'#f1bcff','#a061d5','#5d3c9b')
  jewel(c,320,y,21,45,'#acf1ff','#5b6ec9','#392a72')
  for(let i=0;i<7;i++){
    const a=t*.3+i*2*Math.PI/7
    jewel(c,320+Math.cos(a)*68,y+Math.sin(a)*66,4,8,'#ffdfaf','#e0a6eb','#9f60a7')
  }
  for(let i=0;i<27;i++){
    const x=(i*163)%W,y=(i*23+305-t*13%305)%305
    const r=Math.round(1.5+1.5*Math.sin(i+t*2))
    box(c,'#efbff6',x-r,y,2*r+1)
    box(c,'#dcdaff',x,y-r,1,2*r+1)
  }
}
const scenes={well:[cistern,water],door:[treasure,flames],mirror:[crypt,reflections]}
const cache=new Map()
export function vault(c,room,t){
  const {kind,floor}=room
  const [build,animate]=scenes[kind]
  if(!cache.has(kind)){
    const g=document.createElement('canvas').getContext('2d')
    g.canvas.width=W
    g.canvas.height=H
    const p=colors[kind]
    stonewall(g,p,0,H)
    build(g,p,seed(271*room.id))
    box(g,'#07072059',0,0,W,H)
    for(const x of [0,W-18])shaft(g,x,0,18,H,p)
    stonewall(g,p,floor.y,H)
    box(g,p[5],0,floor.y,W,2)
    box(g,'#08091c85',0,floor.y+12,W,30)
    cache.set(kind,g.canvas)
  }
  c.drawImage(cache.get(kind),0,0)
  animate(c,t)
}
