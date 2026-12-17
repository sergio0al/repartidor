import {box,seed} from './stone.js'

const ink='#100e20'
const sheets=new WeakMap()
const minWidth=6,maxWidth=30,variants=8
const position=(x,y)=>Math.imul(x,73856093)^Math.imul(y,19349663)

// Stamp common courses and column drums from small sheets per palette.
// Narrow slivers and odd cuts at the ends of rows are carved in place.
function sheet(p,h){
  if(!sheets.has(p))sheets.set(p,new Map())
  const rows=sheets.get(p)
  if(!rows.has(h)){
    const c=document.createElement('canvas').getContext('2d')
    c.canvas.width=maxWidth*variants
    c.canvas.height=(maxWidth-minWidth+1)*h
    for(let w=minWidth;w<=maxWidth;w++){
      for(let i=0;i<variants;i++){
        carve(c,i*w,(w-minWidth)*h,w,h,p,i%2===1)
      }
    }
    rows.set(h,c.canvas)
  }
  return rows.get(h)
}

export function ashlar(c,x,y,w,h,p,light=false){
  if(w<minWidth||w>maxWidth||(h!==9&&h!==10&&h!==13))return carve(c,x,y,w,h,p,light)
  // Select in world/room coordinates so adjoining cached strips agree.
  const i=2*((position(x,y)>>>16)%(variants/2))+(light?1:0)
  c.drawImage(sheet(p,h),i*w,(w-minWidth)*h,w,h,x,y,w,h)
}

function carve(c,x,y,w,h,p,light){
  const [,,base,face,edge,glint]=p
  const rand=seed(position(x,y)^w)
  const end=x+w-1,foot=y+h-1
  box(c,ink,x,y,w,h)
  if(w<3||h<3)return
  box(c,base,x,y,w-1,h-1)
  if(light)box(c,face+'88',x,y,w-1,h-1)
  if(w<6||h<5)return

  // Uneven bevels, with a second, deeper step in the lower right.
  const chip=1+rand(3)
  box(c,face,x+1,y,w-3)
  box(c,edge,x+chip,y,1+rand(w-chip-2))
  box(c,face,x,y+1,1,1+rand(h-3))
  box(c,ink,x,y,chip)
  if(chip>1)box(c,face,x+1,y+1,chip-1)
  box(c,'#100d235e',x+1,foot-1,w-2)
  box(c,'#100d235e',end-1,y+1,1,h-2)
  box(c,ink,end-1,foot-1)
  if(!rand(3))box(c,glint,x+chip,y,1+rand(2))
  if(w>=10){
    box(c,edge+'80',x+1,y+2,1,1+rand(h-4))
    box(c,face,x+2,y+1,2+rand(w-6))
    box(c,'#100d234d',end-4,foot-2,3)
  }

  // Broken mineral bands and paired light/dark pixels in the cut face.
  for(let i=0;i<w/7;i++){
    const u=x+1+rand(w-5),v=y+2+rand(h-4)
    if(rand(2)){
      box(c,face+'ab',u,v,2+rand(2))
      box(c,face+'88',u+1,v-1,1+rand(2))
    }else{
      box(c,'#0c0b214d',u,v,1+rand(2))
      box(c,edge+'99',u+1,v+1)
    }
  }
  if(w>10&&!rand(7)){
    let u=x+3+rand(w-7)
    const depth=2+rand(h-2)
    for(let i=0;i<depth;i++){
      u=Math.max(x+1,Math.min(end-2,u+rand(3)-1))
      box(c,ink,u,y+i)
      if(i)box(c,edge+'aa',u+1,y+i)
    }
  }
}

// A narrow fillet catches the light on the left of each fluted shaft.
export function shaft(c,x,y,w,h,p){
  const rim=Math.max(2,Math.floor(w/5))
  for(let j=0;j<h;j+=13){
    const n=Math.min(13,h-j),v=y+j
    ashlar(c,x,v,w,n,p,j%39===13)
    if(n<3)continue
    box(c,p[3],x+1,v+1,rim,n-2)
    box(c,p[4],x+1,v+1,1,n-2)
    box(c,'#110e2199',x+rim+1,v+1,1,n-2)
    box(c,'#110e2177',x+w-rim-1,v+1,rim,n-2)
    if(w>11){
      box(c,p[3],x+w-rim-2,v+1,1,n-2)
      box(c,p[4],x+rim+2,v+1,2)
    }
  }
}

// The same arch spans several bays. Trace its radial joints once per
// radius and palette, including the shadow just inside the opening.
const arches=new Map()
export function archHead(r,p){
  const key=p[0]+'-'+r
  if(arches.has(key))return arches.get(key)
  const c=document.createElement('canvas').getContext('2d')
  c.canvas.width=2*r+1
  c.canvas.height=r
  const segments=2*Math.round(r*Math.PI/22)+1
  for(let i=-r;i<=r;i++){
    const top=r-Math.ceil(Math.sqrt(r*r-i*i))
    const inner=r-Math.round(Math.sqrt(Math.max(0,(r-7)**2-i*i)))
    box(c,ink,r+i,top,1,r-top)
    if(Math.abs(i)<r-8)box(c,'#19172b',r+i,inner+2,1,r-inner-2)
    for(let j=top+1;j<inner;j++){
      const t=Math.atan2(i,r-j)*segments/Math.PI
      const k=t-Math.round(t),depth=r-Math.hypot(i,r-j)
      if(Math.abs(k)>.44)continue
      const bevel=depth<1||k<-.34||Math.abs(t)<.5
      box(c,bevel?p[4]:depth>5?p[2]:p[3],r+i,j)
    }
  }
  arches.set(key,c.canvas)
  return c.canvas
}
