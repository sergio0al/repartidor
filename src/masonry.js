import {box,seed,sprite,drawRoad} from './stone.js'

const slate=['#100f26','#1d1b36','#302b48','#443b59','#5b516d','#82718a','#c59485','#ffce91']
const rock=['#100f26','#19172f','#2b2947','#3a3554','#504660','#6e5972','#b97c75','#f9b37c']
const oak=['#190f26','#351d32','#55293a','#743644','#a9523a','#cd733f','#f3a452','#ffdf89']
const leaf=['#0f1c30','#103338','#195042','#317451','#609746','#a7bc46','#ebe578']

// A single cached foreground. The ledges share their top and end points
// with the tutorial's collisions, including the open canal between banks.
export function foundations(c,stairs){
  const rand=seed(523)
  const b=(...args)=>box(c,...args)
  const [cell,deck,gate,bridge,exit]=stairs
  function block(x,y,w,h,tone,palette=slate){
    const p=palette,k=tone
    b(p[0],x,y,w,h)
    b(p[k-1],x+1,y+1,w-2,h-2)
    b(p[k],x+1,y+1,w-3,h-4)
    b(p[k+1],x+2,y+1,w-5)
    b(p[k+1],x+1,y+2,1,Math.floor(h*.38))
    const cut=1+rand(3)
    for(let i=0;i<cut;i++){
      b(p[0],x+w-1-i,y,1,cut-i)
      b(p[k-1],x+w-2-i,y+cut-i,1,2)
    }
    for(let j=0;j<w/4;j++){
      const u=x+2+rand(w-6),v=y+2+rand(h-5)
      b(p[k-1+rand(3)],u,v,1+rand(3))
    }
    if(w>12&&rand(3)===0){
      let u=x+4+rand(w-9)
      for(let j=0;j<h-3;j++){
        u+=rand(3)-1
        b(p[1],u,y+j)
        if(j>1)b(p[k+1],u-1,y+j)
      }
    }
  }
  function course(x,y,end,h,k,p=slate){
    while(x<end){
      let w=11+rand(15)
      if(end-x-w<9)w=end-x
      block(x,y,w,h,k+rand(2),p)
      x+=w
    }
  }
  function wall(x,y,end,p=slate){
    while(y<c.canvas.height){
      const h=8+rand(5)
      course(x,y,end,h,2,p)
      y+=h
    }
  }
  // Patchy lichens hug the upper surface. Ferns and roots grow out of the
  // joints, leaving the middle of each landing clear.
  function moss(x,y,w,h){
    for(let i=0;i<w;i++){
      const size=Math.round(Math.sin(Math.PI*i/w)*h)
      const d=rand(size+2)
      b(leaf[0],x+i,y-1,1,d+2)
      b(leaf[2],x+i,y,1,d)
      b(leaf[3+rand(2)],x+i,y-1,1,rand(d+1)+1)
      if(rand(3))b(leaf[4+rand(2)],x+i,y-1-rand(2),1,2)
      if(size>4&&!rand(5)){
        for(let j=1;j<=d+rand(5);j++)b(leaf[1+rand(2)],x+i,y+d+j)
      }
    }
  }
  function fern(x,y){
    for(const dir of [-1,1]){
      for(let k=0;k<3;k++){
        const w=4+rand(6)-k,h=4+rand(5)
        for(let i=0;i<w;i++){
          const a=x+dir*i,v=y-Math.round(Math.sin(i/w*2.35)*h)
          b(leaf[0],a,v,2,4)
          b(leaf[2+k],a,v,1,3)
          b(leaf[4+rand(2)],a,v)
        }
      }
    }
  }
  function pavement({x,y,end},tone){
    b(slate[0],x,y,end-x,14)
    course(x,y+8,end,6,2)
    course(x,y,end,10,tone)
    for(let i=x+1;i<end-3;){
      const w=1+rand(6)
      b(slate[6+rand(2)],i,y,Math.min(w,end-i-1))
      i+=w+1+rand(6)
    }
  }
  function pier(x,y,h){
    for(let i=6;i<h;i+=11)block(x+2,y+i,13,11,3)
    for(let i=10;i<h;i+=11)b(slate[5],x+4,y+i,1,6)
    block(x,y,17,7,4)
    block(x+1,y+7,15,6,3)
    block(x,y+h,17,8,4)
  }
  // The cut stones radiate around the arch. Recess the waterway, then
  // bring the keystone and the ends of the bridge forward over it.
  const pools=[]
  function culvert(x,y,r,base){
    pools.push({x,y:base-2,r})
    const spring=y+r
    for(let i=-r;i<=r;i++){
      const h=Math.round(Math.sqrt(r*r-i*i))
      const top=spring-h
      b('#100f24',x+i,top,1,base-top)
      const span=Math.sqrt((r+7)**2-i*i)
      for(let j=h;j<=span;j++){
        const angle=Math.atan2(i,j)
        const edge=Math.abs(Math.sin(angle*12))
        const k=edge<.19?0:edge<.46?2:4
        b(slate[k],x+i,spring-j)
      }
      b(slate[1],x+i,top)
      b(slate[5],x+i,spring-span)
      if(Math.abs(i)<r-2){
        b('#151a36',x+i,top+5,1,base-top-5)
        b('#16304a',x+i,base-9-rand(4),1,10)
        b('#215672',x+i,base-5-rand(2),1,5)
      }
    }
    for(let i=-r+5;i<r;i+=8){
      const h=Math.floor(Math.sqrt(r*r-i*i))
      b('#0b0c1e',x+i,spring-h+1,3,base-spring+h)
      b('#343049',x+i,spring-h+4,1,base-spring+h-6)
      b('#47647b',x+i,base-8,1,5)
    }
    b('#278092',x-r,base-3,r*2,3)
    for(let i=0;i<8;i++)b('#85d7cc',x-r+rand(r*2-6),base-rand(3)-1,2+rand(4))
    block(x-5,y-9,11,12,5)
    for(const d of [-1,1]){
      block(x+(d<0?-r-7:r),spring-1,8,base-spring+1,3)
      block(x+(d<0?-r-8:r-1),spring-3,10,6,4)
    }
  }
  // Bedrock of the cell. Slabs break into smaller, darker fragments below.
  wall(cell.x,cell.y+6,cell.end,rock)
  let x=cell.x
  while(x<cell.end){
    let w=14+rand(13)
    if(cell.end-x-w<10)w=cell.end-x
    const h=8+rand(5)
    block(x,cell.y,w,h,4+rand(2))
    b('#dfab89',x+2,cell.y,w-5)
    b('#ffe0a2',x+3,cell.y,2+rand(w-7))
    for(let i=1;i<w-3;i+=4){
      const v=cell.y+h-2+rand(5)
      b(rock[1],x+i,v,3,2+rand(4))
      b(rock[3],x+i,v,2)
    }
    x+=w
  }
  for(const [u,w] of [[2,25],[51,10],[101,16],[139,13]])moss(u,cell.y,w,6)
  fern(17,cell.y)
  fern(146,cell.y)
  for(const u of [26,35,111,118,123]){
    b(slate[0],u,cell.y-2,5,3)
    b(slate[4],u+1,cell.y-2,3,2)
    b(slate[6],u+1,cell.y-2,2)
  }

  // Oak gallery on sill stones, with two diagonally braced bays.
  wall(deck.x,cell.y,deck.end,rock)
  b('#100d23',deck.x,deck.y,deck.end-deck.x,cell.y-deck.y)
  for(let i=deck.x;i<deck.end;i+=6){
    b('#392033',i,deck.y+10,5,20)
    b('#23172c',i+1,deck.y+13,3,17)
  }
  const posts=[deck.x+8,deck.x+76,deck.end-9]
  for(const u of posts){
    for(const d of [-1,1]){
      if(u+d*30<deck.x||u+d*30>=deck.end)continue
      for(let j=0;j<21;j++){
        const v=cell.y-9-j*.68
        b(oak[0],u+d*(4+j),v,2,9)
        b(oak[3],u+d*(4+j),v+1,2,5)
        b(oak[5],u+d*(4+j),v+2,2)
      }
    }
    block(u-5,deck.y+6,11,24,4,oak)
    b(oak[5],u-3,deck.y+13,1,11)
    b(oak[3],u+1,deck.y+12,1,7)
    b(oak[3],u,deck.y+20,1,5)
    b(oak[2],u-4,deck.y+12,9,2)
    b(oak[2],u-4,cell.y-6,9,3)
    b(oak[5],u-4,cell.y-5,8)
    block(u-7,cell.y-3,15,6,4)
    block(u-6,cell.y+3,13,7,3)
  }
  course(deck.x,deck.y+5,deck.end,7,3,oak)
  course(deck.x,deck.y,deck.end,7,5,oak)
  for(let i=deck.x+1;i<deck.end-12;i+=9+rand(8)){
    b(oak[6],i,deck.y+1,7+rand(4))
    b(oak[4],i+2,deck.y+3,4+rand(4))
    b(oak[2],i+1,deck.y+8,5+rand(7))
    b(oak[4],i+3,deck.y+9,4+rand(4))
  }
  for(const u of posts){
    b(slate[0],u-4,deck.y,9,13)
    block(u-3,deck.y,7,12,4)
    b('#ffce72',u-1,deck.y+3,2,2)
    b('#e49246',u-1,deck.y+8,2,2)
  }

  // A buttressed pedestal takes the weight of the two sliding gates.
  wall(gate.x,gate.y,gate.end)
  pavement(gate,4)
  for(const u of [gate.x,gate.end-17])pier(u,gate.y+10,72)
  const mid=(gate.x+gate.end)/2
  block(mid-14,gate.y+16,28,30,3)
  sprite(c,mid-7,gate.y+21,[
    '......###......','.....#aya#.....','....#aygya#....','...#aygdgya#...',
    '..#aygd#dgya#..','.#aygd#l#dgya#.','#aygd#lll#dgya#','#ygd#lwwwl#dgy#',
    '#gyd#llwlld#yg#','.#gyd#lll#dyg#.','..#gyd#l#dyg#..','...#gyd#dyg#...',
    '....#gyyyg#....','.....#gyg#.....','......###......'
  ],{'#':slate[0],a:'#fff1ab',y:'#ffb950',g:'#ba6334',d:'#452435',l:'#35aabd',w:'#cefffa'})
  moss(gate.x+13,gate.y,16,5)

  wall(bridge.x,bridge.y,bridge.end)
  pavement(bridge,4)
  culvert(bridge.x+60,bridge.y+22,27,331)
  for(const u of [bridge.x+1,bridge.end-18])pier(u,bridge.y+10,60)
  moss(bridge.x+21,bridge.y,23,6)
  moss(bridge.end-28,bridge.y,28,9)
  fern(bridge.end-12,bridge.y)

  // The exposed edge of the gatehouse catches the morning light.
  const y=exit.y
  for(let j=0;j<16;j++){
    const v=y-17*(j+1)
    block(638,v,23,17,3+rand(2))
    b('#ce8465',659,v+1,2,14)
    b('#ffce88',660,v+2,1,7)
    if(j%5===0)block(635,v,29,8,5)
  }
  // Silhouettes behind the low garden walls.
  for(const [x,h] of [[692,45],[710,72],[726,51],[819,35],[1145,38],[1160,58],[1392,48],[1404,77],[1423,43]]){
    for(let i=0;i<h;i++){
      const w=Math.round(h*.16*Math.sin(Math.PI*i/h)**.64)+rand(3)
      b('#293349',x-w,y-h+i,2*w+1,3)
      b('#305158',x-w+1,y-h+i,w,2)
      b('#547254',x-w+1,y-h+i,rand(w+1)+1,2)
      if(!rand(3))b('#a3ad54',x-w,y-h+i,3,2)
    }
  }
  for(const [x,n] of [[680,5],[789,3],[1140,4],[1336,6]]){
    const end=x+n*15
    for(let i=x;i<=end;i+=15){
      block(i,y-20,7,17,3)
      block(i-2,y-9,11,6,4)
    }
    course(x-3,y-5,end+10,6,3)
    course(x-3,y-23,end+10,7,4)
    for(const i of [x,end]){
      block(i-3,y-25,13,25,4)
      block(i-5,y-29,17,7,5)
      moss(i-4,y-29,14,6)
    }
  }
  drawRoad(c,exit)
  return pools
}

export function reflections(c,pools,t){
  for(const {x,y,r} of pools){
    for(let i=0;i<6;i++){
      const a=i*13+t*2+x
      const u=x+(i/3-.84)*r+2*Math.sin(a)
      const w=2+Math.round(2*Math.cos(a))
      if(w>0)box(c,i%2?'#bbfff1':'#4697b9',u,y-i%2,w)
      if(w>=3)box(c,'#376d85',u+1,y-4,w-2)
    }
  }
}
