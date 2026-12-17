import {box,line,disk} from './pixels.js'

const ink='#0b172e',shadow='#103149',copper='#215562',patina='#43857d',rim='#89c6a9'
const brass='#ad6b42',gold='#ecb462',light='#fff3b1'
const panes=['#267b924a','#297e8940','#27529555','#23769352','#315b8b49']

function rivet(c,x,y){
  disk(c,ink,x,y,3)
  disk(c,brass,x,y,2)
  box(c,gold,x-1,y-1,2,2)
  box(c,light,x-1,y-1)
}

// Draw a section of a clear pane, with a bevel and a broken reflection
// running diagonally across the glass rather than across its metal frame.
function pane(c,x,end,y,row,column,dy){
  const width=end-x
  if(width<1)return
  box(c,panes[(row*7+column*3)%panes.length],x,y,width)
  if(width<7)return
  box(c,'#83eded49',x,y,1)
  box(c,'#0e224783',end-2,y,2)
  if(dy===2)box(c,'#88f0ff66',x+1,y,width-3)
  const k=(column*11+row*23)%37
  const u=x+Math.floor(width*.75)+k-19-dy
  if(dy>3&&u>x+1&&u<end-4){
    box(c,'#a4f5ff2c',u,y,3)
    if(u>x+5)box(c,'#bdffff55',u-4,y)
  }
}

// The meridians share the ellipse used by roofY. At the crown a single
// row can span several pixels horizontally, so join successive rib ends.
export function glassDome(c,{l,r,ridge,rise}){
  const levels=[0,24,52,84,119,rise-7]
  const ribs=8
  const span=y=>Math.sqrt(1-(1-y/rise)**2)
  for(let y=0;y<rise;y++){
    const t=span(y),prev=span(Math.max(0,y-1))
    const left=Math.round((l-ridge)*t),right=Math.round((r-ridge)*t)
    c.clearRect(left,y,right-left+1,1)
    const row=levels.findLastIndex(v=>y>=v),dy=y-levels[row]
    for(const side of [-1,1]){
      const width=side<0?l-ridge:r-ridge
      let a=0
      for(let j=1;j<=ribs;j++){
        const radius=width*Math.sin(j*Math.PI/(ribs*2))
        const x=Math.round(radius*t),u=Math.round(radius*prev)
        const from=Math.min(a,x),to=Math.max(a,x)
        const inset=(j-1)%2===0?3:2
        pane(c,from+(side>0?inset:0),to-(side<0?inset:0),y,row,ribs+side*j,dy)
        const heavy=j%2===0
        const n=j===ribs?4:heavy?2:1
        const start=Math.min(x,u)-n,len=Math.abs(x-u)+2*n+1
        box(c,ink,start,y,len)
        box(c,heavy?copper:patina,start+1,y,len-2)
        if(heavy){
          box(c,patina,start+1,y,Math.max(1,len-4))
          box(c,rim,start+1,y)
        }
        a=x
      }
    }
    if(dy<3&&row>0){
      box(c,[ink,patina,shadow][dy],left,y,right-left+1)
      if(dy===1)box(c,rim,left+2,y,Math.floor((right-left)*.38))
    }
  }
  // Leaded diamonds and small amber bosses at the intersections.
  for(const d of [-1,1]){
    const width=d<0?l-ridge:r-ridge
    for(let i=1;i<=ribs;i++){
      const u=width*Math.sin(i*Math.PI/(ribs*2))
      for(const y of levels.slice(1)){
        const x=Math.round(u*span(y))
        if(i%2===0)rivet(c,x,y+1)
        else box(c,rim,x-1,y,2,2)
      }
      if(i>=ribs-1)continue
      const x=Math.round((u+width*Math.sin((i-1)*Math.PI/(ribs*2)))/2)
      for(const sign of [-1,1]){
        line(c,shadow,x,121,x+sign*10,137,2)
        line(c,shadow,x+sign*10,137,x,155,2)
        line(c,patina,x,121,x+sign*10,137)
        line(c,patina,x+sign*10,137,x,155)
      }
      for(let k=-5;k<=5;k++){
        const n=3-Math.floor(Math.abs(k)*.6)
        box(c,ink,x-n-1,137+k,2*n+3)
        box(c,k<0?'#62d9c9':'#328699',x-n,137+k,2*n+1)
      }
      box(c,'#deffeb',x-1,134,1,4)
    }
  }
  // Copper crown, central spine and banded sill.
  box(c,ink,l-ridge,rise-5,r-l,5)
  box(c,patina,l-ridge,rise-4,r-l)
  box(c,copper,l-ridge,rise-3,r-l,2)
  box(c,ink,-7,-6,15,rise+6)
  box(c,copper,-5,-5,11,rise+5)
  box(c,rim,-5,-5,1,rise+5)
  box(c,shadow,1,-5,3,rise+5)
  for(const v of levels){
    box(c,ink,-9,v-2,19,7)
    box(c,brass,-8,v-1,17,4)
    box(c,gold,-7,v-1,15)
    rivet(c,0,v+1)
  }
  for(let y=0;y<13;y++){
    const n=5+Math.floor(37*(y/13)**1.5)
    box(c,ink,-n-2,y-9,2*n+5)
    box(c,y%6?copper:brass,-n,y-9,2*n+1)
    for(let i=-4;i<=4;i++){
      const u=Math.round(n*i/4)
      box(c,i<1?rim:shadow,u,y-9,2)
    }
  }
  disk(c,ink,0,-10,5)
  disk(c,gold,0,-10,3)
  box(c,light,-1,-12,2,2)
}
