import {box,seed,drawRoad} from './stone.js'

const slate=['#100f26','#1d1b36','#302b48','#443b59','#5b516d','#82718a','#c59485','#ffce91']
const leaf=['#0f1c30','#103338','#195042','#317451','#609746','#a7bc46','#ebe578']

// The long walk between the last gap and the overlook.
export function garden(c,exit){
  const rand=seed(523)
  const b=(...args)=>box(c,...args)
  function block(x,y,w,h,k){
    const p=slate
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
  function course(x,y,end,h,k){
    while(x<end){
      let w=11+rand(15)
      if(end-x-w<9)w=end-x
      block(x,y,w,h,k+rand(2))
      x+=w
    }
  }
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
  const y=exit.y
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
  // Corbel the first span out over the valley, below the walking surface.
  for(let i=0;i<11;i++){
    const v=y+60+i*11,w=10+i*12
    c.clearRect(exit.x,v,w,c.canvas.height-v)
    block(exit.x+w,v,18,11,Math.max(2,4-Math.floor(i/3)))
  }
}
