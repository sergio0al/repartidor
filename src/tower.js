import {START,W,H,terrain,leftAt,missing,summit} from './climb.js'
import {box,seed} from './stone.js'
import {rooms} from './rooms.js'
import {roomAt,roofAt} from './architecture.js'

// At each setback a vaulted transfer beam carries the next group of piers.
const plans=[
  [0,'arcade',35,104,224,339,457,587],
  [360,'keep',62,256,397,552],
  [875,'timber',54,164,335,482,594],
  [1320,'spire',175,416],
  [1820,'marble',51,195,308,489,606],
  [2350,'iron',86,277,425,568],
  [2870,'keep',43,189,365,555],
  [3370,'spire',119,442],
  [3850,'garden',59,181,306,414,556],
  [4410,'garden',76,237,411,545],
  [4890,'keep',130,353,529],
  [5440,'marble',54,164,307,435,589],
  [5940,'timber',84,268,424,575],
  [6470,'iron',128,324,525],
  [7050,'spire',121,350,525],
  [7730,'arcade',103,215,334,451,578]
]
const bays=plans.map(([alt,style,...xs],i)=>{
  const base=i?START-alt:START+H,top=START-(plans[i+1]?.[0]??8500)
  const piers=xs.map((x,j)=>{
    const r=style==='keep'?23+j%2*6:style==='marble'?8:style==='spire'?18:8+(i*3+j*5)%9
    return {x,r,style,top:i===plans.length-1?base:top,base}
  })
  return {top,base,piers,style}
})
const piers=bays.flatMap(b=>b.piers)
const nearest=(list,x)=>list.reduce((a,b)=>Math.abs(a.x-x)<Math.abs(b.x-x)?a:b)
const balconies=terrain.map(s=>{
  const mid=Math.round(s.x+s.w/2)
  const bay=bays.find(b=>s.y+6>=b.top)
  const room=roomAt(s),roof=roofAt(s)
  const pier=nearest(bay.piers,mid)
  pier.top=Math.min(pier.top,s.y+5)
  return {s,mid,pier,room,roof}
})
const sections=[
  // First altitude, gallery spacing, granite shades and woven silk
  [0,286,'#39314a','#59475d','#866371','#b58371','#922f40'],
  [974,234,'#32273f','#523449','#815060','#c08469','#6e2137'],
  [2458,316,'#222344','#363762','#52577e','#9095bb','#354885'],
  [3746,260,'#192740','#2d4356','#46646c','#8c9680','#19605f'],
  [5065,330,'#252341','#393557','#625783','#a28fb5','#53396f'],
  [6300,222,'#241831','#402447','#694564','#b68280','#902854'],
  [7684,350,'#231929','#423048','#745165','#ca926d','#8f203d']
]
const tiers=[]
for(const [i,p] of sections.entries()){
  const end=sections[i+1]?.[0]??8380
  const count=Math.round((end-p[0])/p[1])
  for(let n=0;n<count;n++)tiers.push(START-Math.round(p[0]+n*(end-p[0])/count)+40)
}
const palette=y=>sections.findLast(p=>START-y>=p[0])||sections[0]

function masonry(c,top,bottom){
  const b=(...args)=>box(c,...args)
  function trim(x,y,r,p){
    b(p[2],x-r,y,r*2,8)
    b(p[4],x-r+1,y+1,r*2-2,4)
    b(p[5],x-r+2,y+1,r*2-5)
    b(p[3],x-r+2,y+4,r*2-4,2)
  }
  function rose(x,y,r,p){
    for(let i=-r;i<=r;i++){
      const d=Math.round(Math.sqrt(r*r-i*i))
      for(const sign of [-1,1]){
        b(p[2],x+i,y+sign*d-1,1,3)
        b(p[5],x+i,y+sign*d)
      }
    }
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      for(let j=0;j<r;j++){
        b(p[3],x+j*Math.cos(a)-1,y+j*Math.sin(a)-1,3,3)
      }
    }
    b('#dc9c56',x-2,y-2,5,5)
    b('#ffe7a0',x-1,y-1,3,3)
  }
  function arch(x,end,y,p,thick,rise=Math.min(152,(end-x)*.68)){
    const span=end-x
    // A pair of circular segments meeting at a pointed keystone.
    for(let i=0;i<=span;i++){
      const t=2*Math.min(i,span-i)/span
      const h=Math.round(rise*(1-Math.sqrt(t*(1.55-.55*t))))
      const v=y+h
      b(p[2],x+i,v,1,thick+4)
      b(p[4],x+i,v+1,1,thick)
      b(p[3],x+i,v+2,1,thick-2)
      if(i%9===0)b(p[2],x+i,v+2,1,thick-1)
      b(p[5],x+i,v+thick+2)
    }
  }
  for(const [i,y] of tiers.entries()){
    const bay=bays.find(b=>y>=b.top)
    if(!bay||bay.style==='iron'||bay.style==='timber'||y<top-210||y>bottom+32||y<bay.top+135||y>bay.base-170)continue
    const {piers}=bay
    const p=palette(y)
    for(let j=1;j<piers.length;j++){
      const a=piers[j-1],z=piers[j],x=a.x,end=z.x,m=Math.round((x+end)/2)
      if(y<Math.max(a.top,z.top))continue
      const ornate=(i+j)%3===0&&end-x>95
      arch(x,end,y,p,8)
      if(ornate){
        arch(x,m,y+46,p,4)
        arch(m,end,y+46,p,4)
        b(p[3],m-2,y+10,5,84)
        trim(m,y+85,6,p)
        rose(m,y+32,15,p)
        for(let k=0;k<8;k++)b(p[4],m-4+k/2,y+93+k,8-Math.floor(k))
      }else{
        const len=18+(i*7+j*11)%34
        b(p[2],m-5,y,11,14)
        b(p[4],m-3,y+1,7,10)
        b(p[2],m,y+12,1,len)
        for(let k=12;k<len+12;k+=4)b(p[4],m-1,y+k,3,2)
        const v=y+len+12
        b(p[2],m-5,v,11,14)
        b('#cc7749',m-3,v+2,7,9)
        b('#ffda85',m-2,v+3,4,7)
        b(p[2],m,v+1,1,12)
        b(p[4],m-2,v+14,5,3)
      }
    }
  }
  for(let i=1;i<bays.length;i++){
    const {base:y,piers:upper}=bays[i],{piers:lower,style}=bays[i-1]
    if(y<top-205||y>bottom+25)continue
    const p=palette(y)
    const l=Math.min(upper[0].x,lower[0].x)-17
    const r=Math.max(upper.at(-1).x,lower.at(-1).x)+17
    if(style==='iron'||style==='timber'){
      const edge=style==='iron'?p[4]:'#a7583b'
      for(const v of [y-4,y+24]){
        b(p[2],l,v,r-l,8)
        b(edge,l,v+1,r-l,2)
      }
      for(let k=0;k<r-l;k++){
        const v=y+2+Math.abs(k%44-22)
        b(p[2],l+k,v,1,6)
        b(edge,l+k,v+1)
      }
    }else{
      b(p[2],l,y-8,r-l,19)
      for(let k=l+2;k<r-14;k+=14){
        b(p[3],k,y-6,13,13)
        b(p[4],k+2,y-4,9,2)
        b(p[4],k+6,y-2,2,7)
      }
      b(p[4],l,y+8,r-l,2)
      for(let j=1;j<lower.length;j++){
        const left=lower[j-1].x,right=lower[j].x
        if(style==='marble'||style==='garden'){
          const m=Math.round((left+right)/2)
          arch(left,m,y+6,p,5)
          arch(m,right,y+6,p,5)
          b(p[3],m-3,y+8,7,Math.round((right-left)*.34))
          trim(m,y+Math.round((right-left)*.34),7,p)
        }else arch(left,right,y+5,p,10)
      }
    }
    // Outer galleries project beyond the two main shafts of a spire.
    for(const a of upper){
      const support=nearest(lower,a.x)
      if(a.x<lower[0].x||a.x>lower.at(-1).x)brace(a.x,y+3,support)
    }
    for(const a of lower)trim(a.x,y+9,a.r+5,p)
  }
  const spires=bays.at(-1).piers
  // Flying buttresses tie the stepped spires together above the last gallery.
  for(let i=1;i<spires.length;i++){
    const a=spires[i-1],z=spires[i]
    const high=a.top<z.top?a:z,low=high===a?z:a
    if(low.top+115<top||high.top>bottom)continue
    const width=Math.abs(high.x-low.x),rise=low.top-high.top
    for(let k=0;k<=width;k++){
      const t=k/width,x=high.x+Math.sign(low.x-high.x)*k
      const y=high.top+18+Math.round(rise*t+88*(1-Math.sqrt(1-t*t)))
      const p=palette(y)
      b(p[2],x,y,1,16)
      b(p[5],x,y+1,1,2)
      b(p[3],x,y+4,1,9)
      if(k%8===0)b(p[4],x,y+4,1,8)
    }
  }
  function shaft({x,r,top:start,base,style},j){
    if(start>=bottom||base<=top)return
    const framed=style==='iron'||style==='timber'
    const marble=style==='marble'
    const keep=style==='keep'
    const garden=style==='garden'
    const first=start+Math.max(0,Math.floor((top-start)/16))*16
    for(let y=first;y<Math.min(base,bottom);y+=16){
      const p=palette(y),rand=seed(y+j*173),n=(y-start)/16
      const h=Math.min(16,base-y)
      if(framed){
        const wood=style==='timber'
        const face=wood?'#774044':p[3],edge=wood?'#b16b4b':p[5]
        for(let i=0;i<h;i++){
          const a=Math.round((i/16-.5)*(r-2)*2)*(n%2?1:-1)
          b(p[2],x+a-2,y+i,5)
          b(face,x+a-1,y+i,3)
          if(wood)b(p[2],x-1-a,y+i,3)
        }
        for(const u of [x-r,x+r-4]){
          b(p[2],u-1,y,7,h)
          b(face,u,y,4,h)
          b(edge,u,y,1,h)
          b(edge,u+1,y+1,2,2)
        }
        if(n%4===0)trim(x,y,r+3,p)
        continue
      }
      b(p[2],x-r,y,r*2,h)
      b(p[3],x-r+1,y,r*2-4,h-1)
      if(keep||garden){
        for(let i=0;i<2;i++){
          const v=y+8*i
          for(let u=x-r+1;u<x+r-1;){
            const w=Math.min(10+rand(14),x+r-1-u)
            b(p[2],u,v,w,8)
            b(p[3],u,v,w-1,7)
            if(w>3)b(p[4],u+1,v,w-3)
            u+=w
          }
        }
        b('#130e2944',x,y,r,h)
        for(const u of [x-r+1,x+r-6])b(p[4],u,y,3,h-1)
      }else if(marble){
        for(const u of [-6,-1,4]){
          b(p[4],x+u,y,3,h)
          b(p[5],x+u,y,1,h)
        }
        if(n%5===0){
          trim(x,y,r+6,p)
          b('#c88e54',x-r-4,y+2,r*2+8,2)
        }
      }else{
        b(p[4],x-r+1,y,2,h-1)
        b(p[2],x-5,y,10,h)
        b(p[4],x-3,y,5,h-1)
        b(p[5],x-3,y,1,h-1)
        b(p[3],x,y,3,h-1)
        for(let k=0;k<4;k++)b(p[2],x-r+rand(r*2-3),y+rand(h),2)
      }
    }
    if(style==='spire'){
      // Narrow ribs spread out into the crown and plinth of each shaft.
      for(let y=Math.max(top,start);y<Math.min(base,bottom);y++){
        const p=palette(y),d=Math.min(y-start,base-y)
        const flare=Math.round(Math.max(0,1-d/132)**2*50)
        for(const side of [-1,1]){
          const u=x+side*(r+flare-4)
          b(p[2],u-6,y,13)
          b(p[3],u-4,y,8)
          b(p[5],u-4,y,2)
          if(d%13===0)b(p[2],u-4,y,8)
        }
      }
    }
    if(keep)for(let y=start+16;y+80<base;y+=112){
      const p=palette(y)
      for(let i=-5;i<=5;i++){
        const apex=2*Math.abs(i)
        b('#130f26',x+i,y+apex,1,69-apex)
        if(Math.abs(i)<3)b('#d0814c',x+i,y+apex+6,1,57-apex)
      }
      b(p[2],x,y+11,1,56)
      trim(x,y+68,9,p)
    }
    for(const [i,y] of tiers.entries()){
      if(y<start||y>base-195||y<top-195||y>bottom+20)continue
      const p=palette(y)
      for(const dy of [0,76,84])trim(x,y+dy,r+(dy===76?7:4),p)
      // Paired recessed lancets, with a different rhythm in each bay.
      if(!framed&&!keep&&(i+j)%3===1){
        for(const offset of [-4,4]){
          for(let u=-3;u<=3;u++){
            const apex=2*Math.abs(u)
            b(p[2],x+offset+u,y+10+apex,1,62-apex)
            if(Math.abs(u)<2)b(p[5],x+offset+u,y+15+apex,1,51-apex)
          }
          b(p[2],x+offset,y+21,1,47)
          b(p[3],x+offset-3,y+42,7,3)
        }
      }
      if(garden||p===sections[0]&&j%2===0){
        const rand=seed(i*37+j)
        for(const side of [-1,1]){
          let u=x+side*r
          const length=12+rand(garden?54:20)
          for(let k=0;k<length;k++){
            u+=rand(3)-1
            b('#193544',u,y+87+k,2,2)
            if(rand(3)===0){
              const v=u+rand(5)-3
              b('#285551',v,y+87+k,4,4)
              b('#699562',v,y+87+k,3,1)
            }
          }
        }
      }
      if(!garden&&(i+j)%4===0){
        const len=54+(i*13+j*7)%41
        for(let k=-8;k<=8;k++){
          const h=len-Math.abs(k)
          b(Math.abs(k)===7?'#d89b55':k%5===0?p[2]:p[6],x+k,y+92,1,h)
          b('#d89b55',x+k,y+90+h,1,2)
        }
        b('#d89b55',x-1,y+103,3,24)
        b('#d89b55',x-6,y+110,13,2)
      }
    }
  }
  piers.forEach(shaft)
  // Spring the bracket from a real support. Near a setback, stop at
  // the transverse beam instead of reaching into the empty bay below.
  function brace(u,y,pier){
    if(!pier) {
      const bay=bays.find(b=>y>=b.top)
      pier=nearest(bay.piers,u)
    }
    const p=palette(y),d=Math.abs(u-pier.x),dir=Math.sign(u-pier.x)
    const drop=Math.max(0,Math.min(pier.base-y,Math.round(d*.76)))
    if(d<=pier.r)return
    for(let k=0;k<=d;k++){
      const v=y+Math.round(drop*(k/d)**2)
      const x=u-k*dir
      b(p[2],x,v,1,9)
      b(p[4],x,v+1,1,2)
      b(p[3],x,v+3,1,4)
    }
  }
  function balcony({s,mid,pier}){
    const y=s.y+6,x=pier.x,p=palette(y)
    if(y>bottom+25||y<top-350)return
    const half=s.travel+Math.floor(s.w*.4)
    const l=Math.min(x,mid-half),right=Math.max(x,mid+half)
    trim(x,y,pier.r+5,p)
    b(p[2],l,y,right-l,8)
    b(p[4],l,y+2,right-l,2)
    brace(mid,y+6,pier)
    if(s.depth>50){
      const foot=s.hull.at(-1)
      brace(s.x+Math.round((foot.left+foot.right)/2),s.y+s.depth-7)
    }
    if(s.travel){
      b('#ae7959',l,y+5,right-l,2)
      for(let u=l;u<right;u+=6)b('#282238',u,y+4,2,4)
    }
  }
  for(const a of balconies){
    if(a.room)continue
    const {roof,mid,s}=a
    if(roof&&((mid>=roof.l&&mid<=roof.r)||s.y+6>=roof.top-14))continue
    balcony(a)
  }
  rooms(c,top,bottom,palette,brace)
}

const cache=new Map()
let pending
// Prepare the next stretch while the player is still in the current one.
// The synchronous path also handles teleports and browsers without idle time.
function preload(next){
  if(!globalThis.requestIdleCallback||pending!==undefined||cache.has(next))return
  if(next>0||next<Math.floor((summit.y-START)/H)*H)return
  pending=requestIdleCallback(()=>{
    gallery(next)
    pending=undefined
  })
}
function gallery(y){
  if(!cache.has(y)){
    const c=document.createElement('canvas').getContext('2d')
    c.canvas.width=W
    c.canvas.height=H
    c.translate(0,-y)
    masonry(c,y,y+H)
    if(cache.size>=6)cache.delete(cache.keys().next().value)
    cache.set(y,c.canvas)
  }
  return cache.get(y)
}
export function drawTower(c,cam,p){
  const y=Math.floor(cam/H)*H
  c.drawImage(gallery(y),0,y)
  c.drawImage(gallery(y+H),0,y+H)
  preload(p.vy>240?y+2*H:y-H)
  for(const {s} of balconies){
    if(s.y<cam-60||s.y>cam+H||(!s.travel&&s.type!=='crack')||missing(p,s))continue
    const x=Math.round(leftAt(s,p.elapsed)+s.w/2)
    box(c,'#292035',x-4,s.y+3,8,14)
    box(c,'#a07053',x-3,s.y+13,6,3)
  }
}
