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
  if(type==='buttress'){
    band(0,0,w,144)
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
