import {box,line} from './pixels.js'
import {sprite} from './stone.js'
import {contacts,stride,gallop,dismount} from './gallop.js'

const coat={
  '#':'#17132b',n:'#29213a',m:'#51405a',s:'#79617a',
  f:'#542338',d:'#8e3833',b:'#be5432',c:'#e58144',h:'#ffba65',
  w:'#fff4ce',l:'#debc9d',a:'#997e80',g:'#ba6e35',y:'#ffda66',
  v:'#7d1737',r:'#d02436',o:'#ff5940'
}
const barrel=[
  '......#########..............########....',
  '....##hcccccccc##############ccccccch##..',
  '...#hcccccbbbbbbccccccccccccbbbbbbbbcch#.',
  '..#hcccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbcc#',
  '.#hccbcccbbbbbbdbbbbbbbbbbbbdbbbccbbbbbcc#',
  '.#ccbhhcbbbbbbddbbbbbbbbbbddbcbcchcbbbbb#',
  '#ccbbccbbbbbbdddbbbbbbbbbdddbbcccccbbbdb#',
  '#cbbbbbbbbbbbdddbbbbbbbbbdddbbbbbbbbbddb#',
  '#cbbbbbbbbbbddddbbbbbbbbdddbbbbbbbbbddbc#',
  '#bbbbbbbbbbddbdddbbbbbbddddbbbbbbbbddbc#.',
  '#bbbbbbbbbddbbdddddddddddddddbbbbdddbcc#.',
  '.#bbbbbbbdddbbddddddddddddddddddddddbc#..',
  '.#dbbbbbdddddddddddddddddddddddddddbc#...',
  '..#dddddddfdddddddddddddddddddfdddbc#....',
  '...#dddfffffdddddfffffffffffffffddc#.....',
  '....#dffff##fffffff###########ffff#......',
  '.....#####..#######...........####.......'
]
const saddle=[
  '##..................##',
  '#g###............###y#',
  '#dygg############gggd#',
  '#fdddbbbbbbbbbbbbdddf#',
  '.#ffffddddddddddffff#.',
  '.#gyyyyyyyyyyyyyyyyg#.',
  '.#groorrrrrrrrrroorg#.',
  '.#grrrvrrryyrrrvrrrg#.',
  '.#grrvvrrgyygrrvvrrg#.',
  '.#grvvvryyyyyyrvvvrg#.',
  '.#grvvvrrgyygrrvvvrg#.',
  '.#grvvvrrryyrrrvvvrg#.',
  '.#grvvvrrrrrrrrvvvrg#.',
  '.#gyyyyyyyyyyyyyyyyg#.',
  '..#gggggyyyyyyggggg#..',
  '...#####ggyygg#####...',
  '........######........'
]
const neck=[
  '.........#######.....',
  '.......##smnnnnn##...',
  '......#mmn##nnbcc##..',
  '....##mnn#mn#bcchc#..',
  '...#mn###nmnbbcchc#..',
  '..#m##n##mn#dbcccb#..',
  '.##..#n#mmnbdbbccb#..',
  '....#mn#mn#ddbbcccb#.',
  '...#mn#mn#dddbbcccb#.',
  '..#mn#mn#bbdbbbccb#..',
  '.##.#mn#bbbbbbccb#...',
  '...#mm#dbbbbbcccb#...',
  '..#mn#dbbbbbcccb#....',
  '.#mn#dbbbbbbcccb#....',
  '##.#dbbbbbbbccb#.....',
  '..#dbbbbbbbbcch#.....',
  '.#dbbbbbbbbccch#.....',
  '#bbbbbbbbbbccch#.....',
  'bbbbbbbbbbbccch#.....',
  'bbbbbbbbbbbccch#.....',
  'bbbbbbbbbbbcccb#.....',
  'bbbbbbbbbbbhcb#......',
  'bbbbbbbbbbccb#.......',
  'bbbbbbbbbccb#........',
  'bbbbbbbbbcb#.........'
]
const head=[
  '...##.......##..........',
  '...#c#.....#c#..........',
  '...#hb#...#bc#..........',
  '...#cdb####dg#..........',
  '....#cnmmnnnn##.........',
  '...##nnn##nnmms#........',
  '..#mnn##hcc##nnn#.......',
  '.#mn#bc#ycccb#l#n#......',
  '.#n#bcb#gbbbcbww##......',
  '.##bccb#gbb##bhww#......',
  '..#bcbbyy#cw##bcwl#.....',
  '..#bcbd#ggb##dbcww#.....',
  '..#bbbd##dgddbbcchw#....',
  '...#bbdd##gygbbbbchw#...',
  '...#dbbdff##gygbbbcwl#..',
  '....#dddddf##ggg##blww#.',
  '.....##ffffdd##yg#nnml#.',
  '.......####fdd#wy#mn#mm#',
  '...........##ddg#nmmnsm#',
  '.............##f#nmmmm#.',
  '...............##n####..',
  '................#mmm#...',
  '.................###....'
]
const front=[
  '.##...........##.',
  '.#c#.........#c#.',
  '..#b#..###..#b#..',
  '..#db##msm##bd#..',
  '...#nnmnnnnnn#...',
  '..#mnnn#nn#nnm#..',
  '..#n#cbwnlbc#n#..',
  '..#gcbhwwwhbcg#..',
  '..#ybbhwwwcbby#..',
  '..##w#bwllb#w##..',
  '..####clwlb####..',
  '..#gbbcwwwcbbg#..',
  '..#ygbcwlwcbgy#..',
  '...#gbbwlwbbg#...',
  '...#gbbwwwbbg#...',
  '....#ygggggy#....',
  '...#ygmmssmgy#...',
  '...#gmmmmmmsg#...',
  '....#m#mmm#m#....',
  '....#nnmmmnn#....',
  '.....#nnnnn#.....',
  '......#####......'
]

function tail(c,t,bob,speed){
  for(let i=0;i<27;i++){
    const u=i/26,w=Math.round(2+5*(1-u)+3*Math.sin(u*Math.PI))
    const x=-18-i,y=-33+bob+u*u*(20-18*speed)+u*4*Math.sin(7*u-t*13)
    box(c,coat['#'],x,y,1,w)
    box(c,coat.n,x,y+1,1,w-2)
    if(w>4)box(c,coat.m,x,y+1,1,2)
    if(w>6)box(c,coat.m,x,y+w-3)
    if(i>10&&i<23)box(c,coat.n,x,y+w+(i<14?0:1),1,2)
  }
}

function leg(c,i,pose,bob){
  const {cycle,speed}=pose,fore=i>=2,near=i%2===1
  const phase=(cycle-contacts[i]+5)%1
  // During stance the hoof moves backwards by exactly the distance travelled.
  // In flight it folds under the body, reaches ahead and lands heel first.
  const swing=Math.max(0,(phase-.26)/.74)
  const arc=Math.sin(swing*Math.PI)
  const travel=swing ? -.13*stride*Math.cos(swing*Math.PI)-7*Math.sin(2*swing*Math.PI)
    : stride*(.13-phase)
  const root=(fore?13:-13)+(near?1:-2)
  const x=root+travel*speed
  const y=-3-arc*arc*speed*(fore?12:10)
  const hip=-24+bob
  const knee=(root+x)/2+(fore?1:-1)*(2+arc*speed*5)
  const bend=(hip+y)/2+(fore?1:-2)
  const dark=coat['#']
  for(const border of [true,false]){
    const segment=(x1,y1,x2,y2,w,ink)=>{
      const r=w+(border?1:0)
      line(c,border?dark:ink,x1-r,y1-r,x2-r,y2-r,r*2+1)
    }
    segment(root,hip,knee,bend,2,near?coat.b:coat.f)
    segment(knee,bend,x,y,1,near?coat.d:coat.n)
  }
  if(near){
    box(c,coat.b,root-2,hip-3,5,4)
    line(c,coat.c,root+2,hip,knee+2,bend-1)
    box(c,coat.h,knee,bend-1,2)
  }
  box(c,dark,x-2,y-2,5,4)
  box(c,near?coat.w:coat.a,x-1,y-2,3,3)
  box(c,dark,x-2,y,6,3)
  box(c,coat.m,x-1,y,4)
  if(phase<.26&&speed>.5){
    const u=phase/.26
    box(c,'#d79865',x-4-7*u,-1-4*Math.sin(u*Math.PI),3,2)
    box(c,'#ffe297',x-7-8*u,-3-5*Math.sin(u*Math.PI),2)
  }
}

// For the half turn, plant the hind feet and step across with the forelegs.
function pivot(c,turn){
  const shift=Math.round(12*(1-2*turn))
  for(const side of [-1,1]){
    const x=side*5-shift
    box(c,coat['#'],x-3,-26,6,23)
    box(c,coat.f,x-2,-23,4,16)
    box(c,coat.a,x-1,-9,3,3)
  }
  for(const side of [-1,1]){
    const x=side*8,step=Math.round(Math.max(0,side*Math.sin(turn*Math.PI*2))*7)
    const hoof=x+shift-Math.round(side*step*.7)
    for(const border of [1,0]){
      const ink=border?coat['#']:coat.b
      line(c,ink,x-2-border,-26,x+shift-2-border,-15-step,5+2*border)
      line(c,border?ink:coat.d,x+shift-1-border,-13-step,hoof-1-border,-5-step,3+2*border)
    }
    box(c,coat.c,x+shift-1,-14-step,3)
    box(c,coat.l,hoof-1,-6-step,3,4)
    box(c,coat['#'],hoof-3,-3-step,7,3)
    box(c,coat.m,hoof-2,-3-step,5)
  }
  for(let i=-14;i<=14;i++){
    const w=Math.round(12*Math.sqrt(1-(i/15)**2)),y=-32+i
    box(c,coat['#'],-w,y,2*w+1)
    box(c,i>5?coat.f:coat.d,-w+1,y,2*w-1)
    if(i<11)box(c,coat.b,-w+3,y,2*w-5)
    for(const side of [-1,1]){
      if(i<5)box(c,coat.c,side*(w-2),y,2)
      if(i<0)box(c,coat.h,side*(w-3),y)
    }
  }
  for(let x=-10;x<=10;x++){
    const y=-26-Math.abs(x)*.5
    box(c,coat.f,x,y,1,4)
    box(c,coat.y,x,y+1)
  }
  sprite(c,-3,-28,['..###..','.#gyg#.','#gywyg#','.#gyg#.','..###..'],coat)
  sprite(c,-8+shift,-53,front,coat)
}

function seat(p,{x,cycle,speed}){
  return {
    x:Math.round(p.x+x)-1,
    y:p.y-28+Math.round(speed*2.4*Math.cos(2*Math.PI*(cycle-.37)))
  }
}
// Composite the side view before foreshortening. Scaling individual pixels
// would leave translucent seams through the outlines as the horse turns.
let sideView
function profile(c,t,age,pose,bob,nod){
  tail(c,t,bob,pose.speed)
  leg(c,0,pose,bob)
  leg(c,2,pose,bob)
  sprite(c,-21,-36+bob,barrel,coat)
  leg(c,1,pose,bob)
  leg(c,3,pose,bob)
  sprite(c,6,-50+bob+nod,neck,coat)
  sprite(c,-12,-39+bob,saddle,coat)
  sprite(c,14,-56+bob+nod,head,coat)
  // The reins drop onto the pommel when the knight lets go.
  const slack=Math.min(1,Math.max(0,(age-dismount)*7))
  for(let i=0;i<=20;i++){
    const u=i/20,y=-39+bob+nod*u+(1-u)*slack*4+(2+slack*3)*Math.sin(u*Math.PI)
    box(c,coat['#'],10+i,y,1,2)
    box(c,coat.g,10+i,y)
  }
}

// Once the rider is airborne the point of departure stays fixed.
export function horse(c,p,t,age){
  const pose=gallop(age),{turn,cycle,speed}=pose
  const saddlePoint=seat(p,pose)
  const x=saddlePoint.x+1,bob=saddlePoint.y-p.y+28
  const dip=Math.max(0,1-Math.abs(age-dismount-.16)/.18)
  const nod=Math.round(speed*1.6*Math.sin(2*Math.PI*cycle)+dip*4)
  c.save()
  c.translate(x,p.y)
  const width=Math.round(25-12*Math.sin(turn*Math.PI))
  box(c,'#1c17369c',-width,0,2*width,2)
  const angle=Math.min(turn,1-turn)
  if(angle>.28)pivot(c,turn)
  else{
    if(turn>.5)c.scale(-1,1)
    if(!angle)profile(c,t,age,pose,bob,nod)
    else{
      if(!sideView){
        sideView=document.createElement('canvas').getContext('2d')
        sideView.canvas.width=96
        sideView.canvas.height=64
        sideView.translate(48,64)
      }
      sideView.clearRect(-48,-64,96,64)
      profile(sideView,t,age,pose,bob,nod)
      const half=Math.round(48*Math.cos(angle*Math.PI))
      c.imageSmoothingEnabled=false
      c.drawImage(sideView.canvas,-half,-64,2*half,64)
    }
  }
  c.restore()
  return age<dismount?saddlePoint:seat(p,gallop(dismount))
}
