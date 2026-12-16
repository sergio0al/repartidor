import {START,W,H,terrain,leftAt,missing} from './climb.js'
import {box,seed} from './stone.js'

// Rear arcade. Each pier ends at its highest balcony, so the silhouette
// steps down from the crown. Only the original foreground has collision.
const piers=[35,104,224,339,457,587].map((x,i)=>({x,r:[10,14,9,13,9,15][i],top:START}))
const balconies=terrain.map(s=>{
  const mid=Math.round(s.x+s.w/2)
  const pier=piers.reduce((a,b)=>Math.abs(a.x-mid)<Math.abs(b.x-mid)?a:b)
  pier.top=Math.min(pier.top,s.y+5)
  return {s,mid,pier}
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
  function arch(x,end,y,p,thick){
    const span=end-x
    // A pair of circular segments meeting at a pointed keystone.
    for(let i=0;i<=span;i++){
      const t=2*Math.min(i,span-i)/span
      const h=Math.round(span*.68*(1-Math.sqrt(t*(1.55-.55*t))))
      const v=y+h
      b(p[2],x+i,v,1,thick+4)
      b(p[4],x+i,v+1,1,thick)
      b(p[3],x+i,v+2,1,thick-2)
      if(i%9===0)b(p[2],x+i,v+2,1,thick-1)
      b(p[5],x+i,v+thick+2)
    }
  }
  for(const [i,y] of tiers.entries()){
    if(y<top-185||y>bottom+32)continue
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
        for(let k=12;k<len+12;k+=4)b(p[3],m-1,y+k,3,3)
        const v=y+len+12
        b(p[2],m-5,v,11,14)
        b('#cc7749',m-3,v+2,7,9)
        b('#ffda85',m-2,v+3,4,7)
        b(p[2],m,v+1,1,12)
        b(p[4],m-2,v+14,5,3)
      }
    }
  }
  // Flying buttresses tie the stepped spires together above the last gallery.
  for(let i=1;i<piers.length;i++){
    const a=piers[i-1],z=piers[i]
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
  for(const [j,{x,r,top:start}] of piers.entries()){
    if(start>bottom)continue
    for(let y=start+Math.max(0,Math.floor((top-start)/16))*16;y<bottom;y+=16){
      const p=palette(y),rand=seed(y+j*173)
      b(p[2],x-r,y,r*2,16)
      b(p[3],x-r+1,y,r*2-4,15)
      b(p[4],x-r+1,y,2,14)
      b(p[2],x-5,y,10,16)
      b(p[4],x-3,y,5,15)
      b(p[5],x-3,y,1,14)
      b(p[3],x,y,3,15)
      for(let k=0;k<4;k++)b(p[2],x-r+rand(r*2-3),y+rand(14),2)
    }
    for(const [i,y] of tiers.entries()){
      if(y<start||y<top-195||y>bottom+20)continue
      const p=palette(y)
      for(const dy of [0,76,84])trim(x,y+dy,r+(dy===76?7:4),p)
      // Paired recessed lancets, with a different rhythm in each bay.
      if((i+j)%3===1){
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
      if(p===sections[4]||p===sections[0]&&j%2===0){
        const rand=seed(i*37+j)
        for(const side of [-1,1]){
          let u=x+side*r
          const length=12+rand(p===sections[4]?54:20)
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
      if((i+j)%4===0){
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
  for(const {s,mid,pier} of balconies){
    const y=s.y+6,x=pier.x,p=palette(y)
    if(y>bottom+25||y<top-300)continue
    const d=Math.abs(mid-x),dir=Math.sign(mid-x)
    const half=s.travel+Math.floor(s.w*.4)
    const l=Math.min(x,mid-half),right=Math.max(x,mid+half)
    trim(x,y,pier.r+5,p)
    b(p[2],l,y,right-l,8)
    b(p[4],l,y+2,right-l,2)
    // Corbel below each balcony, rooted in the shaft even after a slab falls.
    for(let k=0;k<d;k++){
      const h=Math.round((d-k)**2/(d+12))
      b(p[2],x+k*dir,y+7+h,1,7)
      b(p[4],x+k*dir,y+8+h,1,2)
    }
    if(s.depth>50&&d>pier.r){
      // A second brace carries the foot of the deeper masonry.
      const foot=s.hull.at(-1)
      const u=s.x+Math.round((foot.left+foot.right)/2)
      const span=Math.abs(u-x)
      for(let k=0;k<=span;k++){
        const v=s.y+s.depth-6+Math.round((span-k)*.62)
        b(p[2],x+Math.sign(u-x)*k,v,1,9)
        b(p[4],x+Math.sign(u-x)*k,v+2,1,3)
      }
    }
    if(s.travel){
      b('#ae7959',l,y+5,right-l,2)
      for(let u=l;u<right;u+=6)b('#282238',u,y+4,2,4)
    }else if(s.w>=42&&s.type!=='vault'){
      const a=s.x+4,w=s.w-8
      b(p[2],a,y-18,w,2)
      for(let k=0;k<w;k+=6){
        b(p[2],a+k,y-18,2,13)
        b(p[5],a+k,y-19,2,2)
        b(p[3],a+k-1,y-13,4,3)
      }
    }
  }
}

const cache=new Map()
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
  for(const {s} of balconies){
    if(s.y<cam-60||s.y>cam+H||(!s.travel&&s.type!=='crack')||missing(p,s))continue
    const x=Math.round(leftAt(s,p.elapsed)+s.w/2)
    box(c,'#292035',x-4,s.y+3,8,14)
    box(c,'#a07053',x-3,s.y+13,6,3)
  }
}
