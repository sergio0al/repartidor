import {stairs,riseTime,guide} from './prologue.js'
import {seed,box,sprite} from './stone.js'
import {knight,wakeKnight} from './knight.js'

const stone=['#121127','#1a1933','#232341','#302e50','#444263','#636187','#8d8bab','#bbb5ce']
const rand=seed(2908)
const cache=document.createElement('canvas').getContext('2d')
cache.canvas.width=1260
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
function ivy(x,y,length){
  let u=x
  for(let i=0;i<length;i++){
    if(i%3===0)u+=rand(3)-1
    b('#17243c',u,y+i,2,2)
    if(i%4!==0)continue
    const d=i%8?1:-1
    const k=rand(2)
    b('#112039',u+2*d-2,y+i,5,4)
    b('#1e4345',u+2*d-2,y+i,5,3)
    b(k?'#45805b':'#31635b',u+2*d-1,y+i,3,2)
    b(k?'#8fbd5c':'#55936b',u+3*d,y+i)
    b('#183544',u+3*d,y+i+3,1,2)
  }
}
// Set a tiny view of the ridge deep in the embrasure.
function lancet(x,y){
  const r=16
  for(let j=0;j<4;j++)for(const d of [-1,1]){
    const u=d<0?x-r-9:x+r+1
    brick(u,y+15+8*j,9,8,d<0?3:4)
    b(d<0?'#ab7776':'#f6b079',u+(d<0?8:0),y+16+8*j,1,6)
  }
  for(let i=-25;i<=25;i++){
    const v=Math.round(25-Math.sqrt(625-i*i))
    b(stone[0],x+i,y-9+v,1,26-v)
    for(let j=0;j<10;j++){
      const a=i/25,h=y-9+v+j
      const u=x+Math.round(i-a*j*.4)
      b(stone[j===0?5:j>7?2:3],u,h,1,2)
    }
  }
  for(let i=-4;i<=4;i++){
    const a=i*Math.PI/9
    for(let k=17;k<=25;k++){
      const u=x+Math.round(Math.sin(a)*k),v=y+16-Math.round(Math.cos(a)*k)
      b(stone[1],u,v,1,2)
      b(stone[4],u+1,v)
    }
  }
  brick(x-4,y-10,9,11,5)
  b('#472d43',x-2,y-8,5,6)
  for(let i=-2;i<=2;i++)b('#ecab67',x-2+Math.abs(i),y-5+i,5-2*Math.abs(i))
  for(let i=-r;i<=r;i++){
    const h=r-Math.round(Math.sqrt(r*r-i*i))
    b(stone[0],x+i,y+h,1,47-h)
    if(Math.abs(i)>14)continue
    for(let j=h+3;j<46;j++){
      const cols=['#5559ad','#817fd8','#c48ac8','#fd9596','#ffb276','#ffdc8d','#fff3bd']
      b(cols[Math.min(6,Math.floor(j/5))],x+i,y+j)
    }
    const ridge=38+Math.floor(Math.sin(i*.4)*2+Math.abs(i+3)*.35)
    b('#d8808b',x+i,y+ridge-4,1,50-ridge)
    b('#7a537b',x+i,y+ridge-1,1,47-ridge)
    if(i<-5)b('#483b67',x+i,y+43+Math.round(i*.4),1,3-Math.round(i*.4))
  }
  for(const [u,v,w] of [[-8,13,10],[4,20,11],[-12,23,11],[8,16,5],[-10,15,5]]){
    b('#ffd2af',x+u,y+v,w)
    b('#ffb1a1',x+u+1,y+v-1,Math.floor(w*.5))
  }
  for(const [u,v] of [[5,25],[10,30],[2,34]]){
    b('#65517b',x+u-1,y+v,4,43-v)
    b('#ba6d7f',x+u-1,y+v,1,42-v)
    for(let k=0;k<6;k++)b('#473b6b',x+u-Math.floor(k/2),y+v-6+k,1+2*Math.floor(k/2))
    b('#ffbb78',x+u,y+v+1,1,3)
  }
  for(const i of [-10,-3,4,11]){
    const h=r-Math.round(Math.sqrt(r*r-i*i))
    b('#221d3c',x+i-1,y+h,3,46-h)
    b('#865466',x+i-1,y+13,1,32)
    b('#f2916b',x+i+1,y+27,1,16)
  }
  for(const v of [17,39]){
    b('#211a31',x-16,y+v,33,3)
    b('#b57166',x-14,y+v,29)
    for(const i of [-10,-3,4,11])b('#ffc678',x+i,y+v)
  }
  brick(x-28,y+46,57,6,4)
  b('#ffae70',x-16,y+46,33)
  b('#ffdfa3',x-12,y+46,16)
  for(const u of [-21,20])brick(x+u-3,y+52,7,5,3)
  ivy(x+22,y+3,23)
  ivy(x+26,y+12,24)
  ivy(x-23,y+46,10)
}
function sunbeams(c,t){
  glow(c,146,363,54,'#ffb56650')
  // Each shaft starts in a gap between bars and ends on the floor.
  for(const i of [-9,-2,5,12]){
    for(let j=0;j<53;j++){
      const u=146+i-j*1.17
      const v=367+j
      const w=4+Math.floor(j*.1)
      c.globalAlpha=(.16+.022*Math.sin(t*1.6+i))*(1-j/85)
      box(c,'#ffda88',u,v,w)
      box(c,'#ffe7b0',u,v,1)
    }
    for(let j=0;j<7;j++){
      const a=(t*.15+j/7+i+15)%1
      const x=146+i-59*a+Math.sin(j*13+t)*3
      c.globalAlpha=Math.sin(Math.PI*a)**2
      box(c,'#fff6b8',x,368+a*51,1+(j%5===0))
    }
  }
  c.globalAlpha=1
  glow(c,88,413,31,'#ffb65c39')
}
function tapestry(x,y){
  for(let i=-14;i<=14;i++){
    const n=Math.abs(i)
    const h=57-Math.round(n*.61)-rand(5)-(i===-6||i===8?6:0)
    b('#160f25',x+i,y,1,h+1)
    b(n===14?'#32172a':n===12?'#ad6746':i<-9||i>4&&i<9?'#521632':'#7d2137',x+i,y,1,h)
    b('#bd6b47',x+i,y+48-Math.round(n*.62))
  }
  for(let i=-9;i<=9;i++){
    const n=9-Math.abs(i)
    for(const sign of [-1,1])b('#db884e',x+i,y+31+sign*n,1,2)
  }
  sprite(cache,x-5,y+29,['g....y....g','gg..gyg..gg','.yggyyyggy.','.yyyyyyyyy.','..ggggggg..','..yyyyyyy..'],{g:'#ae613d',y:'#ffb95f'})
  b('#160f25',x-18,y,37,4)
  b('#cf8b5a',x-18,y+1,37)
}

// The same tally marks are mentioned when the old man recognises the cell.
function cellDetails(){
  for(let group=0;group<3;group++){
    const x=60+group*15
    for(let i=0;i<4;i++){
      const u=x+i*3
      b('#16152b',u,376,2,9)
      b('#918394',u,377+rand(2),1,6)
    }
    for(let i=0;i<13;i++)b('#ada0a4',x-1+i,383-Math.floor(i/2))
  }
  // Old straw pallet, a chipped jug and iron shackles.
  for(let i=0;i<72;i++){
    const u=40+rand(35)
    b(['#534037','#846143','#b08a54'][rand(3)],u,419-rand(4),2+rand(6))
  }
  sprite(cache,128,406,[
    '...#####....','...#laa#....','...#ab#.....','..#labbb##..',
    '.#laabb#..#.','#laaabbb#.#.','#laaabbdb##.','#aaabbbdd#..',
    '#ababdbdd#..','#abbdbddd#..','.#bbdbdd#...','..#dddd#....','..######....'
  ],{'#':stone[0],l:'#bd8562',a:'#86524a',b:'#593949',d:'#372637'})
  for(const [x,y] of [[112,333],[523,216]]){
    for(let i=0;i<36;i++){
      const a=i*Math.PI/18
      b('#100f22',x+Math.cos(a)*6-1,y+10+Math.sin(a)*6-1,4,4)
      b(i<18?'#524658':'#898197',x+Math.cos(a)*6,y+10+Math.sin(a)*6,2,2)
    }
  }
  for(const [x,y] of [[24,312],[239,227],[564,159]]){
    for(let i=0;i<=36;i++){
      for(let j=1;j<=4;j++)b('#8b92bf77',x+i*j/4,y+i*(4-j)/4)
      for(let j=9;j<=36;j+=9){
        const a=i*Math.PI/72
        b('#8b92bf88',x+j*(1-Math.cos(a)),y+j*(1-Math.sin(a)))
      }
    }
  }
}
function drain(x,y,w,h){
  // Recessed grilles set into the foundations.
  for(let i=-w;i<=w;i++){
    const a=Math.round(w-Math.sqrt(w*w-i*i))
    b(stone[0],x+i,y+a,1,h-a)
    b(i%7?stone[4]:stone[1],x+i,y+a+1,1,6)
    if(Math.abs(i)<w-5)b('#0f1026',x+i,y+a+9,1,h-a-9)
  }
  for(let i=-w+7;i<=w-7;i+=7){
    const a=Math.round(w-Math.sqrt(w*w-i*i))
    b('#39354c',x+i,y+a+8,3,h-a-8)
    b('#6f5c63',x+i,y+a+8,1,h-a-8)
  }
  b('#1c182c',x-w,y+h-12,2*w,4)
  b('#5c5369',x-w,y+h-11,2*w)
  brick(x-w-4,y+h,2*w+9,8,3)
}
function machinery(){
  for(const x of [295,388]){
    for(let y=107;y<303;y+=18)brick(x-13,y,26,18,3)
    chain(x,97,96)
    brick(x-17,181,34,10,5)
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16
      const u=x+Math.sin(a)*10,v=194+Math.cos(a)*10
      b('#100e24',u-3,v-3,7,7)
      b('#725354',u-2,v-2,5,5)
      b('#cca571',u,v,2,2)
    }
    brick(x-4,190,9,9,4)
  }
  for(let i=0;i<86;i++){
    const d=Math.round(6*Math.sin(Math.PI*i/85))
    b('#15142a',299+i,190+d,1,3)
    b(i%5?'#835a52':'#f9cc7d',299+i,191+d)
  }
}
function grate(c,x,y,width,iron){
  const ink='#110f24'
  for(let u=0;u<width;u+=6){
    box(c,ink,x+u,y-137,5,137)
    box(c,'#635467',x+u+1,y-136,2,134)
    box(c,'#9b8582',x+u+1,y-135,1,130)
  }
  for(let j=8;j<138;j+=34){
    box(c,ink,x,y-j,width,7)
    box(c,'#825651',x+1,y-j+1,width-2,4)
    for(let k=2;k<width-1;k+=6)box(c,'#e1ac6d',x+k,y-j+1,2,2)
  }
  if(!iron)return
  box(c,ink,x+width-7,y-121,7,121)
  box(c,'#afa6a0',x+width-5,y-120,4,120)
  box(c,'#fff0c9',x+width-2,y-119,2,119)
  for(let i=-9;i<=9;i++){
    const w=10-Math.abs(i)
    for(const [r,color] of [[w,'#27152b'],[w-2,'#fcaf40'],[w-4,'#ffec89']]){
      if(r>0)box(c,color,x+width-13-r,y-57+i,r*2-1)
    }
  }
}
function water(c,t){
  const {end}=stairs[3],w=stairs[4].x-end
  box(c,'#121834',end,329,w,120)
  for(let i=0;i<w;i++){
    const y=329+Math.sin(i*.22+t*4)
    box(c,'#29617a',end+i,y,1,9)
    box(c,'#8bd6d6',end+i,y,1,2)
  }
  for(let i=0;i<12;i++){
    box(c,i%2?'#254266':'#3a5774',end+3+(i*17)%(w-10)+Math.sin(i+t*2)*2,334+i*2,4+i%4)
  }
  const age=t%2
  if(age<1)box(c,'#8fbdce',523,234+age*age*95,2,4)
  else if(age<1.6){
    for(const d of [-1,1])box(c,'#c7ffff',522+d*(age-1)*13,328-Math.sin((age-1)*5)*4,2,2)
  }
}

function walls(){
  b(stone[0],0,0,640,540)
  for(let row=0;row<32;row++){
    for(let x=-rand(29);x<630;x+=33)brick(x,row*17,33,17,rand(3)?2:3)
  }
  for(const x of [35,224,381,550,619]){
    b('#100d22aa',x-22,0,43,470)
    for(let y=0;y<460;y+=20){
      brick(x-14,y,29,20,3)
      b(stone[4],x-12,y+1,3,15)
      b(stone[1],x+9,y+1,4,17)
      if(y%100===0)brick(x-19,y,39,9,4)
    }
  }
  chain(112,278,54)
  windowArch(461,168)
  for(const [x,y,len] of [[20,259,92],[195,244,117],[205,230,92],[314,189,94],[329,198,62],[523,103,112]])chain(x,y,len)
  for(let i=0;i<44;i++){
    const x=rand(605),y=rand(410)
    for(let j=0;j<7+rand(14);j++){
      const a=x+Math.sin(j*.5)*2
      b('#172435',a,y+j,2)
      if(rand(4)===0)b('#285150',a-2,y+j,4,2)
    }
  }
  machinery()
  b('#08091d45',0,0,638,540)
  tapestry(74,310)
  lancet(146,331)
  for(const [i,s] of stairs.entries()){
    const end=s.end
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
    // Copper ties and stepped coping repeat the trim of the mountain ruins.
    for(let x=s.x;x<end;x+=12){
      const size=Math.min(12,end-x)
      b('#29243f',x,s.y+14,size,4)
      b('#72627b',x,s.y+14,size-1)
      b('#433c5b',x+1,s.y+15,size-2,2)
      if((x-s.x)%60!==12)continue
      b('#1c152f',x-1,s.y+5,9,14)
      b('#925044',x,s.y+6,7,12)
      b('#de8c55',x,s.y+6,7,2)
      for(const v of [9,15])b('#ffc774',x+2,s.y+v,2,2)
    }
    for(let j=0;j<14;j++){
      const x=s.x+rand(Math.min(140,end-s.x-4))
      b('#15142b',x,s.y-1,2+rand(4),2)
      b('#786477',x,s.y-2,3)
    }
  }
  for(const {x,y,end} of stairs){
    for(let j=x+26;j<Math.min(end-8,x+168);j+=53){
      ivy(j,y+5,12+rand(12))
      ivy(j+5,y+5,7+rand(6))
    }
  }
  cellDetails()
  for(const d of [[198,418,23,49],[267,418,23,49],[339,353,24,53],[430,306,39,62],[585,287,36,55]])drain(...d)
  // Damp mortar, roots and small tufts in the seams of the stairway.
  for(const {x,y,end} of stairs){
    for(let i=0;i<5;i++){
      const u=x+rand(Math.min(125,end-x-8))
      for(let j=0;j<7;j++){
        const d=rand(7)+1
        b('#182c39',u+j,y-d,1,d+rand(8))
        b('#30615c',u+j,y-d,1,d)
        b('#82a36c',u+j,y-d)
      }
    }
  }
  // Grass and wildflowers start where the last stone stair meets daylight.
  for(let x=638;x<1258;x++){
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

// Four offset tongues share a coal bed. Their silhouettes change independently.
const fire={
  '#':'#15132c',d:'#372039',r:'#803139',c:'#cb5534',o:'#ff822c',
  b:'#565176',g:'#dda453',y:'#ffcf47',w:'#fff8b6',h:'#fffdec'
}
const iron=[
  '...rrr...rr...rrr...',
  '..#cyy###oo###yyc#..',
  '.#ggggyyyyyyyygggg#.',
  '.#rcccrcrccrcrcccr#.',
  '..#dr#dd#dd#dd#rd#..',
  '..#gb#co#yc#oc#bg#..',
  '...#r#rc#or#cr#r#...',
  '...#db#c#cc#c#bd#...',
  '....#d########d#....',
  '....#gggggggggg#....',
  '.....#rrrccrrr#.....',
  '......##dddd##......',
  '.......#gbbr#.......',
  '.......#drrd#.......',
  '........#gd#........',
  '........#rd#........',
  '.........##.........'
]
function torch(c,x,y,t){
  const frame=Math.floor(12*t)+x
  const f=.5+.3*Math.sin(frame*.93)+.2*Math.sin(frame*.47)
  glow(c,x,y-7,57+6*f,'#ff59258c')
  glow(c,x,y-5,24+3*f,'#ff9b245c')
  for(const [u,h,w,lean] of [[-4,12,4,-1],[4,14,4,1],[0,20,5,0],[1,11,3,-1]]){
    const phi=frame*.56+u*5
    const height=h+Math.round(3*Math.sin(phi*.66))
    for(let j=0;j<height;j++){
      const a=j/height
      const k=Math.round(w*(1-a)**.78)
      const dx=x+u+Math.round(a*(lean*3+2.6*Math.sin(phi-a*5)))
      box(c,fire.c,dx-k,y-j,2*k+1)
      if(k>0)box(c,fire.o,dx-k+1,y-j,2*k-1)
      if(k>1)box(c,fire.y,dx-k+2,y-j,2*k-3)
      if(k>2)box(c,fire.w,dx-k+3,y-j,2*k-5)
    }
  }
  for(let j=0;j<10;j++){
    const n=Math.floor((10-j)/2),u=x+Math.sin(frame+j*.5)
    box(c,fire.w,u-n,y-j,2*n+1)
    if(n>1)box(c,fire.h,u-n+1,y-j,2*n-1)
  }
  for(let i=0;i<8;i++){
    const u=(t*(21+i)+i*13)%31
    box(c,u>23?fire.c:i%2?fire.y:fire.o,x+Math.sin(i*9+u*.14)*8,y-6-u,1,1+(i%3===0))
  }
  sprite(c,x-10,y-2,iron,fire)
}
// The same ink and three cold highlights as the knight's armour, with warmer
// half-tones for skin, the torn hood and the leather pack.
const sageColors={
  '#':'#15132c',s:'#393755',b:'#586089',l:'#93aaca',a:'#cde3ed',w:'#ffffeb',
  p:'#ffdeb0',f:'#f4ac74',r:'#bd6650',d:'#572e41',m:'#92513d',h:'#cf8050',
  g:'#ec983c',y:'#ffdb65',v:'#203149',o:'#365269',u:'#5e8885',e:'#96b49c'
}
const mantle=[
  '.......########......',
  '.....##hhhhhmmm##....',
  '....#hhmmmddmmmhm#...',
  '...#hmmd####ddmmhm#..',
  '..#hmm##eeuu##ddmm#..',
  '..#md#eeuuuooo##dm#..',
  '.#md#euuooooovu#dd#..',
  '.#dd#uoovvvvvvuo###..',
  '.#d#ooovv#vvovvoo#...',
  '..##oovv##vvoovvu#...',
  '...##vv##vvoouvvoo#..',
  '...#v##uvvoouuvvoo#..',
  '..#ovvooovoouoovvo#..',
  '..#uovuoovoooodddv#..',
  '..#oovuoovooodhhmd#..',
  '.#uovvoovvoovdmmhdv#.',
  '.#oovvoovvovvddmdvv#.',
  '.#ovvvoovvvovvvdvvv#.',
  '#vv#vvovv#vovv#v#vvv#',
  '###.##vv#.####.#.##v#',
  '......##...........##'
]
const oldFace=[
  '.....#######.....',
  '...##wwwwwaa##...',
  '..#wwaaallwaaw#..',
  '.#waappppfflaaw#.',
  '.#apppfffffrlaa#.',
  '.#pffrrffrrrall#.',
  '.#wwwwaaf#ffraw#.',
  '#waaaaall#rf#al#.',
  '.###s###frff#ll#.',
  '.#f##fffr#rr#lb#.',
  '#pffrrr#wwaall#..',
  '#fffr#wwwaallb#..',
  '.###wwwwaallb#...',
  '..#aaal##llb#....',
  '.#awwwaalllb#....',
  '.#wwwaaalbb#.....',
  '#awwallaalb#.....',
  '#aallllbb#.......',
  '.#llb#lb#........',
  '.#lb#.##.........',
  '..##.............'
]
const oldBoot=['..#######','..#mdssb#','..#hmmdd#','.##rddmd#','#hmmdddd#','#########']
const sleeve=[
  '..........####...',
  '...####.##eeuu#..',
  '.##yay###uuuuoo#.',
  '#ppfry#huoouoov#.',
  '#fffrg#mooooovv#.',
  '.#rr#d#mvvvvvv#..',
  '..#####d#vvv##...',
  '.......#####.....'
]
function sage(c,t,talking){
  const x=762,y=260
  const bob=Math.round(.63*Math.sin(t*2.7))
  const nod=talking?Math.round(.7*Math.sin(t*5)):0
  const draw=(u,v,rows)=>sprite(c,x+u,y+v,rows,sageColors)
  box(c,'#17102499',x-17,y,31,2)
  for(const u of [-12,2])draw(u,-6,oldBoot)
  draw(-10,-25+bob,mantle)
  draw(2,-26+bob,[
    '.######..','#hhhhmm#.', '#mdddmhm#','#hmmmmdd#','#hhgygmm#','#dmgggmd#','#dmmdmmd#','#dmmmmmd#','.#######.'
  ])
  draw(-13,-21+bob,['.##.........##..','#hm#########hm#.','#ghhhmmmmmmhmd#.','.##hhhghhhmmd#..','...###yyg###....','.....#mg#.......','......##........'])
  for(let i=0;i<24;i++){
    const u=x-17-Math.floor(i/7)+(i>12&&i<17?1:0)
    box(c,'#15132c',u-1,y-24+i,3)
    box(c,i%5?'#92513d':'#cf8050',u,y-24+i)
  }
  draw(-21,-25,['..#####','.#hghhm#', '#hmddmd#','#md###d#','.##..##.'])
  draw(-20,-17,sleeve)
  const head=-35+bob+nod
  draw(-16,head,oldFace)
  if(t%3.8<.16)box(c,sageColors.f,x-13,y+head+9,3)
  if(talking&&Math.sin(t*19)>.12)box(c,sageColors['#'],x-9,y+head+14,2)
}
const world=document.createElement('canvas').getContext('2d')
world.canvas.width=cache.canvas.width
world.canvas.height=cache.canvas.height
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
export function dungeonView(c,state,t,sky){
  const {p,age,phase,index}=state
  const stand=phase==='rise'?smooth((age-.56)/(riseTime-.56)):1
  const near=phase==='talk'?1:phase==='leave'?1-smooth(age/.8):phase==='meet'?smooth(age/.62):0
  const width=Math.round(220+stand*220-near*188)
  const height=Math.round(width*9/16)
  const x=Math.round(4*(1-stand)+stand*Math.max(0,p.x-132)+near*36)
  const foot=state.ground
  const y=Math.round(foot-height*(.81-.09*stand-.13*near))
  world.clearRect(0,0,world.canvas.width,world.canvas.height)
  if(sky.naturalWidth)world.drawImage(sky,547,9,710,399)
  world.drawImage(cache.canvas,0,0)
  water(world,t)
  // The left grille drops onto its sill. The right one lifts on impact.
  grate(world,stairs[2].x-26,stairs[2].y-138*(1-state.gate),26,true)
  grate(world,stairs[3].x,stairs[3].y-132*state.open,24,false)
  if(p.recoil>0){
    const burst=1-p.recoil/.105
    glow(world,stairs[2].x,p.y-17,30,'#ffce67b0')
    for(let i=0;i<10;i++){
      box(world,'#ffeaa0',stairs[2].x+burst*(10+i*2),p.y-17+(i-5)*burst*6,2,2)
    }
  }
  if(x<205)sunbeams(world,t)
  for(const u of [[35,374],[224,320],[415,235],[619,204]])torch(world,...u,t)
  for(let i=0;i<97;i++){
    const u=(i*41+t*3)%680,v=128+(i*79+t*6)%296
    world.globalAlpha=.5+.4*Math.sin(t*2+i)
    box(world,i%3?'#b3c5fc':'#ffce87',u,v)
  }
  world.globalAlpha=1
  if(x+width>630)glow(world,660,212,105,'#ffecada3')
  if(x+width>720)sage(world,t,phase==='talk')
  if(phase==='rise')wakeKnight(world,p,t,age/riseTime)
  else knight(world,p,t)
  if(phase==='climb'&&p.on){
    const path=guide(state)
    const pulse=Math.floor(t*14)%path.points.length
    path.points.forEach(([a,v],i)=>{
      box(world,'#211833',a-1,v-1,4,4)
      box(world,i===pulse?'#fff':index===2?'#84f6ff':'#ffcf6a',a,v,2,2)
    })
    const a=path.success?path.x:stairs[index].end-15,v=path.y-12+Math.sin(t*4)*2
    for(let k=-5;k<=5;k++){
      box(world,'#22182d',a+k,v-Math.abs(k),1,5)
      box(world,'#ffe58f',a+k,v+1-Math.abs(k),1,2)
    }
  }
  c.imageSmoothingEnabled=false
  c.drawImage(world.canvas,x,y,width,height,0,0,c.canvas.width,c.canvas.height)
  if(stand<1){
    const shade=c.createRadialGradient(264,193,78,300,163,362)
    shade.addColorStop(0,'#09072300')
    shade.addColorStop(.64,'#0907233d')
    shade.addColorStop(1,'#08071ce0')
    c.globalAlpha=1-stand
    box(c,shade,0,0,640,360)
    c.globalAlpha=1
  }
  if(phase==='leave')box(c,'rgba(255,244,208,'+smooth((p.x-890)/56)+')',0,0,640,360)
}
