import {box,seed} from './stone.js'

const bark=['#1b152d','#332039','#553041','#80413c','#ac573d','#dc8744','#ffcb6b']
const foliage=['#16233a','#183441','#23514a','#427248','#749339','#b4bd3c','#ecd34c','#ffed82']
const rand=seed(738)
const tree=document.createElement('canvas').getContext('2d')
tree.canvas.width=228
tree.canvas.height=157
tree.translate(106,155)
const b=(...args)=>box(tree,...args)

// Each knot specifies a centre and radius. Sweep a band of shaded bark
// along the branch, then follow its grain with broken ridges.
function limb(...knots){
  const sections=[]
  for(let i=1;i<knots.length;i++){
    const [x,y,r]=knots[i-1],[u,v,w]=knots[i]
    const n=Math.ceil(Math.hypot(u-x,v-y))
    for(let j=0;j<n;j++){
      const f=j/n
      sections.push([x+(u-x)*f,y+(v-y)*f,Math.round(r+(w-r)*f)])
    }
  }
  for(const [x,y,r] of sections)b(bark[0],x-r-1,y-r-1,2*r+3,2*r+3)
  for(const [x,y,r] of sections){
    b(bark[1],x-r,y-r,2*r+1,2*r+1)
    b(bark[2],x-r,y-r,Math.ceil(r*1.6)+1,Math.ceil(r*1.6)+1)
    b(bark[3],x-r,y-r,r+1,r+1)
    b(bark[5],x-r,y-r,1+r%3,2)
  }
  for(const d of [-.95,-.62,-.28,.13,.55,.88]){
    const phase=rand(12)
    sections.forEach(([x,y,r],j)=>{
      const offset=d*r+Math.sin(j*.28+phase)*r*.13
      const k=d<-.5?4:d<0?3:2
      if(rand(5))b(bark[k-1],x+offset,y,2,2)
      if((j+phase)%11<6)b(bark[k+1],x+offset-1,y,1,2)
    })
  }
}
function spray(x,y,r,light){
  const leaves=[]
  for(let j=0;j<r*3;j++){
    const u=rand(2*r)-r
    const h=Math.round(Math.sqrt(r*r-u*u)*.62)
    const v=rand(2*h+1)-h
    leaves.push([x+u,y+v,v])
    b(foliage[0],x+u-5,y+v-4,10,9)
  }
  leaves.sort((a,b)=>b[1]-a[1])
  for(const [u,v,h] of leaves){
    const k=Math.max(1,Math.min(5,light-Math.round(3*h/r)+rand(2)))
    b(foliage[k],u-4,v-3,9,7)
    for(let j=0;j<9;j++){
      const i=u+rand(12)-6,a=v+rand(8)-5
      b(foliage[k-1],i,a,3,3)
      b(foliage[k+1],i,a,3,2)
      if(rand(3)===0)b(foliage[k+2],i+1,a-1,2,2)
    }
  }
}
for(const [x,y,r] of [[-60,-83,23],[5,-81,36],[66,-78,33]])spray(x,y,r,1)
limb([1,-31,10],[18,-51,7],[42,-55,4],[54,-66,2],[77,-71,1])
limb([-2,-30,10],[-15,-50,8],[-46,-57,5],[-57,-70,3],[-80,-71,1])
limb([-44,-57,4],[-49,-75,2],[-39,-92,1])
limb([2,-12,14],[0,-25,12],[2,-43,10],[-4,-61,8],[6,-75,6],[1,-106,2])
limb([-5,-59,6],[-29,-75,4],[-38,-91,1])
limb([8,-4,7],[25,-7,4],[35,-3,2],[48,-1,1])
limb([-7,-9,7],[-12,-7,6],[-32,-6,5],[-45,-2,1])
limb([4,-18,5],[-1,-5,4],[-13,-1,1])
// Run the grain down into the roots across the joins between limbs.
for(let i=-11;i<=11;i++){
  const k=i<-6?4:i<0?3:i<6?2:1
  for(let j=0;j<20;j++){
    const x=i+Math.round(Math.sin(.3*j+i*.2)*1.5+i*j*j/720)
    const y=-25+j+Math.round(2*Math.sin(i))
    b(bark[k],x,y,2,2)
    if((i+12)%4===0)b(bark[k+(j%8<4?1:-1)],x,y)
  }
}
for(const [x,y,r,k] of [[-77,-69,17,3],[-49,-86,25,3],[-33,-109,24,4],[0,-118,29,4],
  [48,-104,32,3],[85,-76,24,3],[35,-77,23,2],[14,-89,20,3],[-13,-76,13,2]])spray(x,y,r,k)
for(const [x,y,length] of [[-55,-62,13],[-29,-56,8],[60,-63,16],[26,-68,12],[-82,-58,10]]){
  for(let i=0;i<length;i++){
    b(foliage[1],x,y+i)
    if(i%3===0){
      const u=x+(i%2?-2:0)
      b(foliage[2],u,y+i,3,4)
      b(foliage[4],u,y+i,2,2)
    }
  }
}
for(let j=0;j<160;j++){
  const u=rand(98)-50,v=-rand(5)-1
  b(foliage[1],u,v,2,1-v)
  b(foliage[3+rand(3)],u,v,2,2)
  if(j%8===0)b(foliage[7],u,v-1)
}

export function oak(c,t,rootX,rootY){
  c.save()
  c.translate(rootX,rootY)
  c.drawImage(tree.canvas,-106,-155)
  // Leaves drift over the path but behind both actors.
  for(let i=0;i<14;i++){
    const f=(t*(.13+i%4*.019)+i*.371)%1
    const a=5*i+t*3
    const x=-72+(i*43)%174-27*f+Math.sin(a)*8
    const y=-72+68*f+Math.cos(a)*3
    box(c,foliage[3],x,y,3,2)
    box(c,foliage[i%2?6:5],x,y-1,3,2)
    box(c,foliage[7],x+Math.round(Math.sin(a)*2),y-1)
  }
  c.restore()
}
