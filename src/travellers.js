import {encounters} from './encounters.js'
import {box,sprite} from './stone.js'
import {line,glow} from './pixels.js'
import {H} from './climb.js'

const ink='#141125'
const colors={
  '#':ink,d:'#372e40',s:'#54516a',b:'#828197',l:'#a6bac7',w:'#eeecdc',
  a:'#704342',c:'#ac653e',g:'#e4a04a',y:'#ffda7f',m:'#84614d',
  f:'#b49873',o:'#e0c599',p:'#fff1c7',r:'#7f2935',v:'#d65436',
  t:'#194354',u:'#247375',j:'#6db9a0',h:'#a35541',e:'#e9a365',n:'#ffc896'
}
const skull=[
  '....#####....','..##ppoof##..','.#ppooffoff#.', '.#pooofmoof#.',
  '#offoooffmm#.', '#o###fo###f#.', '#o###mo###m#.', '.#ffm#mffm#..',
  '..#oo#oof#...', '..#pfofof#...', '...#m#m##....','...#ooff#....','....####.....'
]
const ribs=[
  '...###o###...', '.#ooffpofoo#.', '#of###o###fo#','#m#pffoffp#m#',
  '.#f###o###f#.','.#moofpfoom#.','..##m#o#m##..','..#oofpfoo#..',
  '...###f###...','....#fof#....'
]
const helm=[
  '.....###.....','...##gla##...','..#slggsba#..','.#sbbggbbba#.',
  '.#baacccaab#.','#lgcccccccgl#','###ddddddd###','.#bd#####da#.',
  '.#sbg#s#s#a#.','..#sg#b#ba#..','...#ddaaa#...','....#####....'
]
const scroll=[
  '...#######..','..#pppoppo#.','..#omffmfp#.','..#oppoop#..','.#pfmffmp#..',
  '.#oppppo#...','##offrrfo#..','#opoprvopp#.','.#########..'
]
function bone(c,x,y,u,v){
  line(c,ink,x-1,y-1,u-1,v-1,3)
  for(const [a,b] of [[x,y],[u,v]]){
    box(c,ink,a-1,b-2,3,5)
    box(c,colors.f,a,b-1,1,3)
  }
  line(c,colors.o,x,y,u,v)
}
function shield(c,x,y){
  sprite(c,x,y,[
    '.##########.','#gcccccccca#','#cdrrggrrda#','#crrrggrrra#',
    '#crgyyyygra#','#arrrggrrra#','#adrrggrrda#','.#aragdraa#.',
    '.#adaggaad#.','..#adrdda#..','...#aaaa#...','....####....'
  ],colors)
}
function remains(c,relic,t){
  box(c,'#160f20a8',-24,-2,49,3)
  // A snapped blade and the remains of a leather sword belt.
  box(c,ink,-23,-4,30,4)
  box(c,colors.b,-22,-3,19)
  box(c,colors.a,-1,-3,7,2)
  box(c,colors.c,-3,-5,2,5)
  if(relic==='frost'){
    bone(c,-11,-5,-22,-3)
    bone(c,-20,-4,-27,-6)
    bone(c,-8,-4,-20,-10)
    bone(c,-20,-10,-26,-4)
    c.save()
    c.translate(-6,-6)
    c.rotate(-Math.PI/2)
    sprite(c,-6,-5,ribs,colors)
    c.restore()
    sprite(c,0,-13,skull,colors)
    bone(c,1,-7,-6,-3)
    bone(c,-6,-3,-14,-2)
    sprite(c,12,-11,helm,colors)
    for(const [x,y] of [[-21,-11],[-10,-13],[3,-14],[16,-12]]){
      box(c,'#85c5df',x,y,6,2)
      box(c,'#ddfcff',x+2,y,3)
      box(c,'#72b7da',x+4,y+2,1,3)
    }
  }else{
    const ring=relic==='ring'
    if(ring)c.scale(-1,1)
    bone(c,-3,-6,7,-10)
    bone(c,7,-10,16,-3)
    bone(c,-4,-4,9,-2)
    bone(c,9,-2,21,-4)
    sprite(c,-11,-15,ribs,colors)
    bone(c,-9,-14,-14,-7)
    bone(c,-14,-7,-10,-3)
    bone(c,1,-13,4,-6)
    bone(c,4,-6,11,-4)
    sprite(c,-9,-26,skull,colors)
    if(ring){
      shield(c,-21,-12)
      sprite(c,-9,-29,helm.slice(0,6),colors)
      box(c,colors.g,8,-6,2,3)
      box(c,colors.y,8,-6)
    }else{
      sprite(c,-25,-12,helm,colors)
      sprite(c,17,-8,['...a..','.rvvr.','..of..','..po..','.rvvr.'],colors)
    }
  }
  const x=relic==='frost'?-14:6
  glow(c,x+5,-6,14,'#ffc251',.26+.1*Math.sin(t*3))
  sprite(c,x,-9,scroll,colors)
  const a=(t+.3)%3
  if(a<.74){
    const r=Math.round(3*Math.sin(a*Math.PI/.74))
    box(c,'#ffde72',x+7-r,-12,r*2+1)
    box(c,'#fffada',x+7,-12-r,1,2*r+1)
  }
}

const face=[
  '.....#######.....','...##llwwlll##...','..#lbllwwblbbl#..',
  '.#bllbllbllbsbb#.','.#bbeeeehhsbsbs#.','.#bnennehhsslsb#.',
  '.#ehhhheehhssbs#.','.#ddddhhehhlssb#.','.#e##ehehhbbssb#.',
  '#neeehhe#hbsbs#..','#eehhhehhdbssb#..','.#hbbbllbbbsb#...',
  '.#lldddbbsbs#....','..#llbbllbs#.....','..#blwlbbs#......',
  '...#bllss#.......','...#sbsb#........','....#bs#.........','.....##..........'
]
export function lopePortrait(c,x,y,t,voice=0){
  sprite(c,x,y,face,colors)
  if(t%4.5<.19)box(c,colors.h,x+3,y+8,2)
  if(voice>.025){
    box(c,ink,x+4,y+12,3,2)
    box(c,colors.h,x+5,y+13,2)
  }
}
function lope(c,t,voice,right){
  const breath=Math.round(.63*Math.sin(t*2.7))
  box(c,'#1a1025b0',-22,-2,48,3)
  // The battered sword props up his folded hands.
  box(c,ink,-16,-27,5,27)
  box(c,colors.b,-15,-19,3,18)
  box(c,colors.w,-15,-17,1,15)
  box(c,colors.a,-14,-25,2,5)
  box(c,colors.g,-15,-27,3,3)
  box(c,ink,-21,-21,16,5)
  box(c,colors.c,-20,-20,14,2)
  box(c,colors.y,-19,-20,11)
  for(let i=0;i<22;i++){
    const base=Math.min(-1,-22+i+Math.round(Math.sin(.56*i-3*t)*i*.12))
    box(c,ink,i,base,1,2-base)
    box(c,i%6<3?colors.t:colors.u,i,base+1,1,-base)
    box(c,colors.j,i,base+1)
  }
  sprite(c,-9,-24+breath,[
    '....###########....','..##jtuuujjuutt##..', '.#jjjuuuutt#slllb#.',
    '#tuttutt###blwwwlb#','#sttgggt##sbbbbslb#','#bsbgygb#ddggaaacg#',
    '#lbsgggbs#sslbbsb#.','.#bbssbbb#lsbssb#..','..#bbbsss#bbsss#...',
    '..#ddadadd#ssd#....','..#aaggggagaa#.....','..#tttggttttt#.....',
    '..#tuutuuuttt#.....','..#tttuttutt#......'
  ],colors)
  sprite(c,-20,-15,[
    '........#####...........','.......#llwlb##.........','......#bbsssbbb###......',
    '......#dacaasbbbbl#####.','......#sbssa##bssbslllb#','.....#sbbba#..##sbbbbbs#',
    '.....#bsss#.....#ddaaad#','....#lbbs#......#bsllbb#','....#bss#......#dbbbbs#.',
    '...#bbsb#...####bssbs#..','..#dggga#..#llbbggga#...','.##sbbbs#.#bbsssbbbs#...',
    '#lbbsbbs##lbbbbsssss#...','#ssssssd##dssssssssd#...','########.###########....'
  ],colors)
  line(c,ink,2,-16+breath,-13,-23,6)
  line(c,colors.s,3,-15+breath,-12,-22,4)
  line(c,colors.l,3,-15+breath,-12,-22)
  sprite(c,-18,-25,['..######.','.#llwwlb#','#blbbbsb#','#bsbsbsb#','.#######.'],colors)
  c.save()
  if(right){c.translate(-1,0);c.scale(-1,1)}
  lopePortrait(c,-10,-36+breath,t,voice)
  c.restore()
  sprite(c,14,-12,helm,colors)
}
export function travellers(c,cam,t,p,reading){
  for(const person of encounters){
    if(person.on.y<cam||person.on.y>cam+H+42)continue
    c.save()
    c.translate(person.x,person.on.y)
    if(person.speech){
      lope(c,t,reading?.voice,p.x>person.x)
    }else remains(c,person.relic,t)
    c.restore()
  }
}
