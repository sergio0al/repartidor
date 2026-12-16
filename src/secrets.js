import {START,W,H} from './climb.js'
import {box,sprite} from './stone.js'

const cat=[
  '..#.....#....',
  '..##...##....',
  '..#o###o#....',
  '.#ooooooo#...',
  '.#boooobo#...',
  '.#owwpwwo#...',
  '..#wwwww#....',
  '..#oowwo##...',
  '..#oowwoo#...',
  '..#oowwoo#...',
  '..#ww#ww##...',
  '..########...'
]
const colors={'#':'#251932',o:'#ed8038',w:'#ffedbb',p:'#fa676d',b:'#331e3a'}
export function companions(c,p){
  const t=p.elapsed
  if(p.cat&&p.y>START-H){
    // Perch on the finial, clear of the player's path.
    c.save()
    c.translate(40,-72)
    const y=START-12
    for(let i=0;i<8;i++){
      const v=y+9-i*.55+Math.sin(t*5-i*.45)*1.5
      box(c,colors['#'],20+i,v,3,4)
      box(c,i<5?colors.o:colors.w,21+i,v+1,1,2)
    }
    sprite(c,11,y,cat,colors)
    if(t%3<.16)box(c,colors.o,13,y+4,7)
    if(p.x<48)sprite(c,13,y-10+Math.sin(t*4)*2,[
      '.rr.rr.','rwwrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'
    ],{r:'#f43a58',w:'#fff5cc'})
    c.restore()
  }
  if(!p.moth)return
  const x=p.x+21*Math.cos(t*2),y=p.y-49+4*Math.sin(t*4)
  for(let i=1;i<=5;i++){
    box(c,'#ffec9f',x+Math.sin(t*2)*i*1.7,y+i*1.9)
  }
  for(const d of [-1,1]){
    const flap=Math.round(3+2*Math.cos(t*22))
    for(let i=1;i<=flap;i++){
      box(c,'#f58e40',x+i*d,y-i,1,4)
      box(c,'#fff393',x+i*d,y-i,1,2)
    }
  }
  box(c,'#fffce0',x,y-2,1,6)
}

// Fireflies in the gardens and occasional meteors above the ice.
export function nightLights(c,cam,t){
  const h=-cam
  if(h<3450)return
  if(h<5170){
    for(let i=0;i<55;i++){
      const y=START-3746-i*24+Math.cos(i+t)*7
      if(y<cam||y>cam+H)continue
      const x=i*173%W+Math.sin(t*.7+i)*12
      box(c,'#81ff9938',x-2,y-2,5,5)
      box(c,'#b8ff88',x-1,y-1,3,3)
      if(Math.sin(t*3+i)>0)box(c,'#fffdab',x,y)
    }
  }
  if(h<6300)return
  const phase=t%7
  if(phase>1.3)return
  const x=630-phase*560,y=cam-48+phase*280
  for(let i=0;i<32;i++)box(c,i<6?'#ffebc4':i<14?'#feb4ee':'#a984d488',x+2*i,y-i,2,2)
  box(c,'#fff7dd',x-3,y,7)
  box(c,'#fff7dd',x,y-3,1,7)
}
