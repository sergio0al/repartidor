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
// The same tally marks are mentioned when the old man recognises the cell.
function cellDetails(){
  for(let group=0;group<3;group++){
    const x=89+group*15
    for(let i=0;i<4;i++){
      const u=x+i*3
      b('#16152b',u,381,2,9)
      b('#918394',u,382+rand(2),1,6)
    }
    for(let i=0;i<13;i++)b('#ada0a4',x-1+i,388-Math.floor(i/2))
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
  for(const [x,y] of [[43,354],[121,354],[523,216]]){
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
  windowArch(461,168)
  for(const [x,y,len] of [[43,275,78],[57,245,80],[205,230,92],[314,189,94],[329,198,62],[523,103,112]])chain(x,y,len)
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
    for(let j=0;j<23;j++){
      const x=s.x+rand(Math.min(140,end-s.x-4))
      b('#15142b',x,s.y-1,2+rand(4),2)
      b('#786477',x,s.y-2,3)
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
// An old traveller leaning on a knotted stick. His head hangs below the
// hump of the mantle. The hands, the staff and the boots stay planted.
const sageColors={
  '#':'#231e30',d:'#372e39',b:'#50403f',m:'#725746',l:'#997552',
  h:'#b89871',r:'#754338',k:'#99644e',f:'#c48f6c',a:'#e0b18a',
  s:'#827880',w:'#b7afa2',y:'#ece0bd',v:'#45403e',o:'#646047',u:'#888461'
}
const mantle=[
  '...........######..........',
  '.........##hhhlll##........',
  '........#hlmlmmmlll#.......',
  '.......#lmmmbbbmmmlm#......',
  '......#lmmbdddbbmmlmm#.....',
  '.....#lmmbddbbbmmbbblm#....',
  '....#lmmbbmbbmmmddbbbm#....',
  '...#llmbmmmlmlmbbmmmmm#....',
  '...#lmmmlhlmmbbmbmmmmmb#...',
  '..#lmlllmmmbbmmbbmlmbbb#...',
  '..#lmmmbbbdbbmbbmlmmmbb#...',
  '..#bbdddddmmlmbblmmmbbb#...',
  '..#ddvvvoobmmbdmlmbbmmmb#..',
  '..#dvvouuobbbdbmmmbbdmbb#..',
  '.#dmvuoovvbdvdbmbbbmmdbb#..',
  '.#dbvvovvbdvovdbdbmmbdbb#..',
  '.#ddbbvbddvooovddbbbdbdd#..',
  '.#bbbdbddvouovvbbddbdvvd#..',
  '.#mmmdbdvooovvvomdbdvoov#..',
  '.#bllmmlmmbbbbbmlmlmmmlb#..',
  '.#vdbbblhlmlmlmbbmbbdbbv#..'
]
const rags=[
  '...#vvvmvdbddvvvooobddvv#...',
  '...#vovbvdbddvvoovvbddov#...',
  '...#oovmvvbdbovvvvdbddov#...',
  '..#uovvmvdbdoovvkrrkddvvd#..',
  '..#oovbmddbdoovvrbrkddovv#..',
  '..#ovvbmdvbdoovvkrkkdvovd#..',
  '.#vovdbmdvdvoovvvvbddvovd#..',
  '.#ovvdbddvdovvddvobddvovv#..',
  '.#ovvdb#dvvoov#dvobddvvovd#.',
  '#vv#vd##dvovvd#dvvd#dvvo#d#.',
  '.##.##..#vvvd#.###..#vvv##..',
  '.........#vd#........#v#....'
]
const face=[
  '......#####.....',
  '....##yyyww##...',
  '...#yyaaffyww#..',
  '..#waafffkkwws#.',
  '..#afkkffffwsw#.',
  '..#ayyyyfkfwsw#.',
  '.#fywwsffkakww#.',
  '.#ak##fkffkfws#.',
  '#aafffkffkkws#..',
  '.#kkwwwwffsw#...',
  '..#yyywwwwsw#...',
  '..#dssywwss#....',
  '.#wwwwywssw#....',
  '.#wyywwswss#....',
  '#swwywwsw##.....',
  '.#ywwssw#.......',
  '.#wwssw#........',
  '#ws#ws#.........',
  '.#..##..........'
]
function sage(c,t){
  const x=764,y=260
  const bob=Math.round(.65*Math.sin(t*2))
  box(c,'#17102499',x-15,y,32,2)
  for(const u of [-8,6]){
    sprite(c,x+u-5,y-7,['...#bbbd#','...#mmbb#','...#bbbd#','..#mlmbd#','..#mbbmb#','.#mmmbbd#','#########'],sageColors)
  }
  sprite(c,x-13,y-17,rags,sageColors)
  sprite(c,x-12,y-35+bob,mantle,sageColors)
  sprite(c,x-19,y-31+bob,face,sageColors)
  if(t%4<.16)box(c,sageColors.k,x-15,y-24+bob,2)
  for(let i=0;i<25;i++){
    const u=x-20-Math.floor(i/6)+(i>12&&i<17?1:0)
    box(c,'#302334',u-1,y-25+i,3)
    box(c,i%5?'#865b3f':'#bd9062',u,y-25+i)
  }
  sprite(c,x-24,y-26,['..#####','.#hmlmb#','#lmbbb#','.#bd##'],sageColors)
  sprite(c,x-23,y-17,['..#####.....##..','.#aafff####oll#.', '#fkkfkkmommuoov#','.#ffkkbvvvoovvv#','..#######vvvvv#.','.........#####..'],sageColors)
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
  for(const u of [[31,381],[257,322],[417,238],[596,213]])torch(world,...u,t)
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
  if(phase==='leave')box(c,'rgba(255,244,208,'+smooth((p.x-890)/56)+')',0,0,640,360)
}
