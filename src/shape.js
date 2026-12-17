// Geometry is in local pixels. The same stepped courses define the artwork
// and the collision hull. Grass, fabric and hanging vines have no collision.
export function courses(s){
  const {w,type,id}=s
  const rows=[]
  function band(left,y,width,h){
    rows.push({left,right:left+width,top:y,bottom:y+h})
  }
  function center(y,width,h){
    band(Math.floor((w-width)/2),y,width,h)
  }
  if(type==='gallery'||type==='lintel'){
    center(0,w,10)
    center(10,w-4,6)
  }else if(type==='passage'){
    center(0,w,10)
    center(10,w-4,9)
  }else if(type==='table'){
    center(0,w,9)
    for(const x of [6,w-13])band(x,9,7,34)
  }else if(type==='cupboard'){
    center(0,w,9)
    center(9,w-6,120)
  }else if(type==='shelf'){
    center(0,w,8)
    center(8,w-8,5)
  }else if(type==='tiles'||type==='balcony'||type==='chimney'){
    center(0,w,10)
    center(10,w-6,type==='chimney'?45:9)
    if(type==='balcony')center(19,w-17,7)
  }else if(type==='vault'){
    // Preserve a high opening on the landing side so the next jump clears it.
    const reverse=s.dir<0
    const ledge=(y,h,start,end)=>band(reverse?end:start,y,w-start-end,h)
    ledge(0,10,0,0)
    ledge(10,9,2,4)
    if(reverse){
      ledge(19,9,4,8)
      ledge(28,9,7,13)
      ledge(37,6,12,17)
    }else{
      ledge(19,9,4,15)
      ledge(28,9,4,26)
      ledge(37,9,6,33)
      ledge(46,9,6,37)
      ledge(55,9,9,40)
      ledge(64,6,15,44)
    }
  }else if(type==='pier'){
    const course=(y,h,inset)=>band(s.dir>0?0:inset,y,w-inset,h)
    course(0,10,0)
    course(10,6,2)
    course(16,24,5)
    course(40,6,8)
    course(46,6,14)
  }else if(type==='buttress'||s.join){
    // Both halves of a ruin meet at the rebound face. Only the back
    // steps inwards, leaving the full runway and the vertical edge intact.
    const wall=type==='buttress', flushLeft=wall?s.dir>0:s.join<0
    const course=(y,h,inset)=>band(flushLeft?0:inset,y,w-inset,h)
    if(wall){
      course(0,10,0)
      course(10,6,2)
      course(16,45,2)
      course(61,8,2)
      course(69,55,2)
    }
    const y=wall?124:0
    course(y,10,wall?2:0)
    course(y+10,6,2)
    course(y+16,50,5)
    for(let i=0;i<4;i++){
      const inset=wall&&id<0 ? .45+i*.12 : .23+i*.18
      course(y+66+i*8,8,Math.floor(w*inset))
    }
  }else if(type==='pillar'){
    center(0,w,10)
    center(10,25,6)
    center(16,19,40)
    center(56,15,6)
    center(62,9,5)
  }else if(['tower','gate'].includes(type)){
    const gate=type==='gate'
    const inset=gate?0:Math.min(10,Math.floor(w*.12))
    const width=gate?w-12:w-inset*2
    const base=gate?111:id===1?150:70
    center(0,w,10)
    center(10,w-4,6)
    band(inset,16,width,base-16)
    if(!gate&&id!==1){
      for(let i=0;i<4;i++)center(base+i*7,Math.max(7,width-i*8),7)
    }
  }else{
    center(0,w,10)
    if(type==='crack')center(10,w-6,5)
    else if(type==='bridge'){
      center(10,w-4,5)
      center(15,w-12,4)
    }else if(type==='ferry'){
      center(10,w-6,7)
      center(17,15,6)
    }else{
      let y=10
      for(let width=w-6;width>=7;width-=14){
        center(y,width,8)
        y+=8
      }
      if(y<22)center(y,11,5)
    }
  }
  return rows
}
export function solid(s){
  const hull=courses(s)
  return {...s,hull,depth:hull.at(-1).bottom}
}
