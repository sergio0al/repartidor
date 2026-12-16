import {stairs,riseTime} from './prologue.js'
import {seed,box,sprite} from './stone.js'
import {knight,wakeKnight} from './knight.js'

const stone=['#121127','#1a1933','#232341','#302e50','#444263','#636187','#8d8bab','#bbb5ce']
const rand=seed(2908)
const cache=document.createElement('canvas').getContext('2d')
cache.canvas.width=1220
cache.canvas.height=540
const b=(...args)=>box(cache,...args)
const glow=(c,x,y,r,tint)=>{
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,tint)
  g.addColorStop(1,tint.slice(0,7)+'00')
  box(c,g,x-r,y-r,2*r,2*r)
}
function brick(x,y,w,h,n){
  b(stone[0],x,y,w,h)
  b(stone[n],x+1,y+1,w-2,h-3)
  b(stone[n+1],x+2,y+1,w-5)
  b(stone[n-1],x+2,y+h-4,w-2,2)
  for(let i=0;i<w/4;i++){
    b(stone[n+(rand(2)?1:-1)],x+2+rand(w-6),y+2+rand(h-6),1+rand(3))
  }
  if(!rand(5)){
    let a=x+w/2
    for(let i=1;i<h/2;i++)b(stone[1],a+=rand(3)-1,y+i,2)
  }
}
function chain(x,y,len){
  for(let i=0;i<len;i+=6){
    b('#100f22',x-2,y+i,5,8)
    b('#464057',x-1,y+i,3,6)
    b('#1c182f',x,y+i+1,2,4)
    b('#9a7766',x-1,y+i,2)
    b('#807280',x,y+i+4,1,4)
  }
  b('#100e21',x-5,y+len,11,10)
  b('#716074',x-4,y+len+1,8,2)
  b('#2c2844',x-3,y+len+3,7,5)
}
function windowArch(x,y){
  for(let k=-31;k<=31;k++){
    const d=Math.round(31-Math.sqrt(31*31-k*k))
    b(stone[0],x+k,y+d,1,78-d)
    b(stone[4],x+k,y+d+1,1,7)
    if(Math.abs(k)<22){
      const h=Math.round(21-Math.sqrt(21*21-k*k))
      b('#4f75b8',x+k,y+12+h,1,61-h)
      b('#92e1ff',x+k,y+33+h,1,40-h)
      b('#ddfbff',x+k,y+47+h,1,26-h)
    }
  }
  for(const d of [-1,1]){
    for(let j=0;j<4;j++)brick(x+(d<0?-32:22),y+30+j*11,11,11,3+rand(2))
    for(const k of [10,21,28])for(let i=0;i<8;i++){
      const a=Math.round(k*(1-i/31))
      b(stone[1],x+d*a,y+i+31-Math.sqrt(31*31-k*k),2,2)
    }
  }
  for(let i=-16;i<=16;i+=8){
    b('#14162e',x+i-2,y+10,4,64)
    b('#526397',x+i+1,y+16,1,57)
  }
  for(const v of [32,58]){
    b('#14162e',x-21,y+v,43,4)
    b('#4f597f',x-21,y+v,43)
    for(let k=-16;k<=16;k+=8)b('#99868a',x+k,y+v+1,2,2)
  }
  brick(x-35,y+74,71,8,4)
  glow(cache,x,y+51,80,'#719fff45')
  for(let i=-19;i<=19;i+=8){
    for(let j=0;j<140;j++){
      cache.globalAlpha=.24*(1-j/140)
      b('#93ddff',x+i-j*.66,y+71+j,4+Math.floor(j/14))
    }
  }
  cache.globalAlpha=1
}
function walls(){
  b(stone[0],0,0,640,540)
  for(let row=0;row<32;row++){
    for(let x=-rand(29);x<630;x+=33)brick(x,row*17,33,17,rand(3)?2:3)
  }
  for(const x of [9,224,381,550,619]){
    b('#100d22aa',x-22,0,43,470)
    for(let y=0;y<460;y+=20){
      brick(x-14,y,29,20,3)
      b(stone[4],x-12,y+1,3,15)
      b(stone[1],x+9,y+1,4,17)
      if(y%100===0)brick(x-19,y,39,9,4)
    }
  }
  windowArch(175,281)
  chain(121,311,42)
  windowArch(460,192)
  for(const [x,y,len] of [[43,275,78],[57,245,80],[205,230,92],[314,189,94],[329,198,62],[523,103,112]])chain(x,y,len)
  for(let i=0;i<44;i++){
    const x=rand(605),y=rand(410)
    for(let j=0;j<7+rand(14);j++){
      const a=x+Math.sin(j*.5)*2
      b('#172435',a,y+j,2)
      if(rand(4)===0)b('#285150',a-2,y+j,4,2)
    }
  }
  b('#08091d45',0,0,638,540)
  for(const [i,s] of stairs.entries()){
    const end=stairs[i+1]?.x??1220
    for(let y=s.y;y<540;y+=16){
      for(let x=s.x;x<end;x+=29)brick(x,y,Math.min(29,end-x),16,y===s.y?4:2+rand(2))
    }
    b('#0e0e23',s.x,s.y+12,end-s.x,6)
    for(let x=s.x;x<end;x+=20){
      const w=Math.min(20,end-x)
      brick(x,s.y,w,12,4+rand(2))
      b('#d5b39a',x+1,s.y,w-2)
      b('#fff0be',x+2,s.y,rand(8)+2)
    }
    for(let j=0;j<23;j++){
      const x=s.x+rand(140)
      b('#15142b',x,s.y-1,2+rand(4),2)
      b('#786477',x,s.y-2,3)
    }
  }
  // Damp mortar, roots and small tufts in the seams of the stairway.
  for(const {x,y} of stairs){
    for(let i=0;i<5;i++){
      const u=x+rand(125)
      for(let j=0;j<7;j++){
        const d=rand(7)+1
        b('#182c39',u+j,y-d,1,d+rand(8))
        b('#30615c',u+j,y-d,1,d)
        b('#82a36c',u+j,y-d)
      }
    }
  }
  // Grass and wildflowers start where the last stone stair meets daylight.
  for(let x=638;x<1218;x++){
    b('#123743',x,260,1,3+rand(8))
    b('#458447',x,259,1,rand(6)+2)
    b('#c4dd51',x,259-rand(3),1,3)
    if(!rand(8)){
      const d=rand(7)+3
      b('#6ba242',x,260-d,2,d)
      b(rand(2)?'#fff59e':'#ffb896',x-1,259-d,4,2)
    }
  }
}
walls()

function torch(c,x,y,t){
  const flame=t*13+x
  glow(c,x,y-6,79+Math.round(4*Math.sin(flame)),'#ff8536a6')
  box(c,'#100d24',x-7,y+8,15,12)
  box(c,'#583340',x-6,y+9,13,9)
  box(c,'#a06448',x-5,y+9,11)
  for(const d of [-5,5])box(c,'#ffb759',x+d,y+12,1,2)
  box(c,'#100d24',x-3,y,6,23)
  box(c,'#a45232',x-1,y,2,20)
  for(let j=6;j<19;j+=5){
    box(c,'#27172b',x-3,y+j,7,3)
    box(c,'#fa9840',x-2,y+j,5)
  }
  for(let i=0;i<5;i++){
    box(c,i===0?'#ffe383':i<3?'#a5643b':'#241625',x-7+i,y+i,15-2*i)
  }
  for(let i=1;i<=17;i++){
    const w=Math.round((17-i)/3)
    const u=x+Math.sin(flame+i*.39)*i*.18
    box(c,'#fc5321',u-w,y-i,2*w+1)
    if(i<14)box(c,'#ffbb36',u-w+1,y-i,2*w-1)
    if(i<9)box(c,'#fffac4',u-2,y-i,5)
  }
  for(let i=0;i<5;i++){
    const u=(t*27+i*8)%39
    box(c,'#ffbd50',x+Math.sin(u*.32+i)*4,y-8-u,1,2)
  }
}
const sageColors={'#':'#221938',v:'#32254a',p:'#604174',l:'#a45878',g:'#e7974e',
  y:'#ffe396',w:'#fffbdf',s:'#c4cee4',b:'#7a7da6',a:'#c37454',f:'#ffcc91'}
const elder=[
  '.......######........',
  '.....##swwwws##......',
  '....#sswwwwwwws#.....',
  '...#swwwwwwwwwws#....',
  '...#swaffffffaww#....',
  '..#swfaafffffafws#...',
  '..#swwwwffwwwwwss#...',
  '..#sw##sff##safws#...',
  '..#swaafgffaaffws#...',
  '..#swwafffaffwwss#...',
  '..#swwwwwwwwwwsbs#...',
  '.#bswwwbbwwwwwsbs##..',
  '.#bsswwwwwwwwsbsppl#.',
  '.#pbswwwwwwwsbsplll#.',
  '.#gbswwwwwwsbsgllpp#.',
  '#pgbswwwwwssygplpppv#',
  '#ppgswwwwssgpplppppv#',
  '#vpgbswwssbpppppppvv#',
  '#vpvgswsbpgppppppvvv#',
  '#vpvgswbvpgppppvvvvv#',
  '#vpvgbbvvgygggggggv#.',
  '#vpvgvvvvvvvppppppv#.',
  '#ppvgvvvvvvvppppppv#.',
  '#ppvgvvvvvvvppppppv#.',
  '#ppvgvvvvvvvppppppv#.'
]
function sage(c,t){
  const x=760,y=260
  for(let i=0;i<18;i++){
    const r=9+Math.floor(i/4)
    box(c,'#21152f',x-r,y-18+i,2*r+1)
    box(c,i===15?'#f0ab54':'#503563',x-r+1,y-18+i,2*r-1)
    box(c,'#271c40',x-5,y-18+i,5)
    box(c,'#c38456',x-6,y-18+i)
  }
  const bob=Math.round(Math.sin(t*2)*.65)
  sprite(c,x-10,y-40+bob,elder,sageColors)
  if(t%4<.18)box(c,'#c37959',x-5,y-33+bob,6)
  box(c,'#251636',x-18,y-37,4,37)
  box(c,'#d39251',x-17,y-37,1,37)
  sprite(c,x-21,y-46,['....#....','...#y#...','..#ywy#..','.#ywwwy#.','.#gywyg#.','..#gyg#..','...#g#...','...#y#...'],sageColors)
  glow(c,x-17,y-42,14,'#ffc251a8')
  sprite(c,x-19,y-22+bob,['.##########','#fffgylpppv#','#aaagypvvv#','.#########'],sageColors)
}
const world=document.createElement('canvas').getContext('2d')
world.canvas.width=cache.canvas.width
world.canvas.height=cache.canvas.height
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function dungeonView(c,state,t,sky){
  const {p,age,phase,index}=state
  const stand=phase==='rise'?smooth((age-.56)/(riseTime-.56)):1
  const near=phase==='talk'?1:phase==='leave'?1-smooth(age/.8):phase==='meet'?smooth(age/.62):0
  const width=Math.round(192+stand*248-near*188)
  const height=Math.round(width*9/16)
  const x=Math.round(17*(1-stand)+stand*Math.max(0,p.x-132)+near*36)
  const foot=state.ground
  const y=Math.round(foot-height*(.82-.10*stand-.13*near))
  world.clearRect(0,0,world.canvas.width,world.canvas.height)
  if(sky.naturalWidth)world.drawImage(sky,547,9,710,399)
  world.drawImage(cache.canvas,0,0)
  for(const u of [[31,381],[257,322],[407,276],[596,213]])torch(world,...u,t)
  for(let i=0;i<97;i++){
    const u=(i*41+t*3)%680,v=128+(i*79+t*6)%296
    world.globalAlpha=.5+.4*Math.sin(t*2+i)
    box(world,i%3?'#b3c5fc':'#ffce87',u,v)
  }
  world.globalAlpha=1
  if(x+width>630)glow(world,660,212,105,'#ffecada3')
  if(x+width>720)sage(world,t)
  if(phase==='rise')wakeKnight(world,p,t,age/riseTime)
  else knight(world,p,t)
  if(phase==='climb'&&p.on){
    const target=stairs[index+1]
    const end=Math.min(p.x+142,target.x+112)
    for(let i=1;i<=12;i++){
      const u=i/12
      const a=p.x+(end-p.x)*u,v=p.y-12-40*u-56*4*u*(1-u)
      box(world,'#211833',a-1,v-1,4,4)
      box(world,i===Math.floor(t*13)%14?'#fff':'#ffcf6a',a,v,2,2)
    }
    const a=end,v=target.y-12+Math.sin(t*4)*2
    for(let k=-5;k<=5;k++){
      box(world,'#22182d',a+k,v-Math.abs(k),1,5)
      box(world,'#ffe58f',a+k,v+1-Math.abs(k),1,2)
    }
  }
  c.imageSmoothingEnabled=false
  c.drawImage(world.canvas,x,y,width,height,0,0,c.canvas.width,c.canvas.height)
  if(phase==='leave')box(c,'rgba(255,244,208,'+smooth((p.x-890)/56)+')',0,0,640,360)
}
