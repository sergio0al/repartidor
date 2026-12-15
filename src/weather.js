import {birds,birdAt,START,W,H,windAt} from './climb.js'
import {box,sprite} from './stone.js'

const plumage={
  '#':'#18152f',d:'#362241',b:'#703447',a:'#b65438',r:'#ed813c',
  o:'#ffbe48',g:'#ffe27c',l:'#e4ae82',w:'#fff4ce',s:'#82718b'
}
const falcon=[
  '..................#####.....',
  '.................#raabb#....',
  '...........######owbdgg#....',
  '###......##baaaaroww#wwg##..',
  '#sb#######bbddbbaalwwwwwoo#.',
  '.#dssaaabdddbbbbaallwww##o#.',
  '..##dbbbbbbaaaaaallwww#..#..',
  '.#ssdd####bblllllwww##......',
  '######....##wwwwww##........',
  '..........#o##oo##..........',
  '..........##.#g#............'
]
// Overlapping primary feathers, folded in the middle of the downstroke.
const wings=[
  ['##..........','#s##........','.#ss##......','.#dbas##....','..#dbbar#...','..#sdbbar#..','...#sdbbar#.','..##ddbaaa#.','....##dbba#.', '......#dba#.'],
  ['###............','#ss####........','.##bbas###.....','..#ddbbaar###..','..####dbbaarr#.','.....#sdddbba#.','......#####db#.'],
  ['.###########..','##ssbbaaaaar##','#ddddbbbbbaaa#','.####ddddbbba#','.....########.'],
  ['......#######.','....##dbbaaar#','...#dsdbbaar#.', '..#sdbbaar##..','..##dbba##....','.#dbbb##......','#ssd##........','####..........'],
  ['.......#####','......#dbar#','.....#dbaar#','....#sdbaar#','....#sdbab#.','...#sddba#..','...##dbba#..','...#sdbb#...','..#ssdb#....','..##sd#.....','..#sd#......','..###.......']
]
export function drawBirds(c,cam,t){
  for(const bird of birds){
    const {x,y}=birdAt(bird,t)
    if(y<cam-20||y>cam+H+20)continue
    c.save()
    c.translate(Math.round(x),Math.round(y))
    c.scale(Math.sign(bird.speed),1)
    const phase=t*12+bird.phase
    const frame=Math.round(2+2*Math.sin(phase))
    const wing=wings[frame]
    const top=[-12,-7,-3,-1,0][frame]
    for(let i=0;i<3;i++){
      const d=(t*4+i*.33)%1
      box(c,'#ffe7a69c',-18-d*15,i*3-3,Math.round(9*(1-d))+1)
    }
    sprite(c,4-wing[0].length,top-2,wing,plumage)
    sprite(c,-14,-5,falcon,plumage)
    sprite(c,2-wing[0].length,top,wing,plumage)
    c.restore()
  }
}

// A slow layer of distant flecks and a faster layer of turning leaves.
// World-space paths keep the gusts continuous when the camera moves.
const leafColors=[
  ['#7a293e','#da5230','#ffac38','#ffe180'],
  ['#9b3d34','#f18b26','#ffce46','#fff3ad'],
  ['#6b2442','#c43c41','#fa7438','#ffc55e']
]
function leaf(c,x,y,a,colors){
  const [shadow,base,light,tip]=colors
  const tilt=Math.round(Math.sin(a)*2)
  const h=1+Math.round(Math.abs(Math.cos(a))*2)
  for(let i=-3;i<=3;i++){
    const dy=Math.round(tilt*i/3)
    const size=Math.round((1-Math.abs(i)/3)*h)
    box(c,shadow,x+i,y+dy-size,1,size+2)
    if(size)box(c,base,x+i,y+dy-size,1,size+1)
    if(size>1)box(c,light,x+i,y+dy-size)
  }
  box(c,tip,x+2,y+tilt-1,2)
  box(c,shadow,x-4,y-tilt+1)
}
export function gusts(c,cam,t){
  if(cam>START-1884||cam+H<START-2458)return
  c.save()
  for(let i=0;i<148;i++){
    const streak=i%4===0
    const far=i%4===1
    const speed=(far?108:205)+(i*47%106)
    const phase=t*speed+i*271
    const x=phase%(W+144)-32
    const y=START-1884-(i*137%574)+Math.sin(phase*.021+i)*10+Math.cos(phase*.043)*4
    if(y<cam-12||y>cam+H+12)continue
    const strength=windAt(y)
    if(streak){
      const len=34+i%13*3
      for(let j=0;j<len;j+=3){
        c.globalAlpha=strength*(1-j/len)*.72
        box(c,'#fff2bd',x-j,y+Math.sin((phase-j)*.038+i)*3,3)
      }
    }else if(far){
      c.globalAlpha=strength*.82
      box(c,'#ffa33c',x,y,4,2)
      box(c,'#ffe384',x+2,y-1,2)
    }else{
      c.globalAlpha=strength
      leaf(c,x,y,t*8+i*2,leafColors[i%3])
    }
  }
  c.restore()
}

export function pennant(c,x,y,t){
  box(c,'#231735',x-1,y-31,3,31)
  box(c,'#f8bc6a',x,y-32,1,32)
  box(c,'#fff6bb',x-1,y-33,3,3)
  for(let i=0;i<34;i++){
    const top=y-29+Math.sin(i*.29-t*11)*i*.09
    const h=10-Math.floor(i/4)
    box(c,'#681b3c',x+1+i,top,1,h+1)
    box(c,(i%11)<4?'#ffe191':'#ed4738',x+1+i,top,1,h-1)
  }
}
