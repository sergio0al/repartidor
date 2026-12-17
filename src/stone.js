import {terrain,platforms,START,BREAK_TIME,breakAge,leftAt,missing} from './climb.js'
import {box} from './pixels.js'
import {path,surface} from './surfaces.js'
import {interiors} from './interiors.js'
export {box}

export function seed(n){
  let a=1000+n
  return max=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return Math.floor(max*a/4294967296)}
}
export function sprite(c,x,y,rows,colors){
  rows.forEach((row,j)=>[...row].forEach((ch,i)=>{if(colors[ch])box(c,colors[ch],x+i,y+j)}))
}

const stone=['#17172e','#252640','#363654','#4d4965','#695f77','#937b86','#d4a08b','#ffcf90']
const grass=['#112438','#123f43','#24604e','#468445','#82ad3e','#bbd64d','#ffe68a']
const frost=['#202646','#293e72','#4370ab','#70b8ce','#b1eef0','#d3fffb','#fffde8']
const jade=['#15213c','#153c51','#166463','#29a879','#66dfaa','#c0ffbc','#ffe693']
const orchid=['#1b1638','#472965','#753a8f','#ac5bbb','#e893e3','#ffcced','#ffe8ae']
const autumn=['#28203a','#542646','#923049','#c14941','#ea7939','#ffb33f','#ffe379']

function ruin(s){
  const c=document.createElement('canvas').getContext('2d')
  const {w,id,type}=s
  const rand=seed(id*937)
  const altitude=START-s.y
  const vine=altitude>=6300?orchid:altitude>=5065?frost:altitude>=3746?jade:
    altitude>=2458?frost:altitude>=974?autumn:grass
  const b=(...args)=>box(c,...args)
  c.canvas.width=w+40
  c.canvas.height=Math.max(260,s.depth+88)
  c.translate(20,40)
  function block(x,y,width,height,k){
    if(width<2)return
    b(stone[0],x,y,width,height)
    b(stone[k],x+1,y+1,width-2,height-3)
    b(stone[k+1],x+1,y+1,width-2)
    b(stone[k+1],x+1,y+1,1,height-3)
    b(stone[Math.max(1,k-1)],x+2,y+height-3,width-2)
    for(let i=0;i<width*.28;i++){
      b(stone[Math.max(1,k+rand(3)-1)],x+1+rand(width-2),y+2+rand(height-4),1+rand(2),1+rand(2))
    }
    if(width>9&&rand(4)===1){
      let dx=x+3+rand(width-7)
      for(let j=0;j<height*.65;j++){
        dx+=rand(3)-1
        b(stone[1],dx,y+j)
        if(j>2)b(stone[k+1],dx+1,y+j)
      }
    }
  }
  function masonry(left,y,width,h,k){
    let x=0
    while(x<width){
      let size=12+rand(12)
      if(width-x<size+6)size=width-x
      block(left+x,y,size,h,k+rand(2))
      x+=size
    }
  }
  if(type==='gallery'||type==='lintel'){
    const roof=type==='lintel'
    masonry(0,0,w,10,roof?4:3)
    masonry(2,10,w-4,6,2)
    b('#17142a',2,5,w-4,5)
    b(roof?'#82604c':'#712745',3,6,w-6,3)
    b(roof?'#d69861':'#cc6945',3,6,w-6)
    for(let i=8;i<w-9;i+=14){
      b('#452438',i,6,6,3)
      b('#c78450',i+1,7,4)
      b('#ffdc8c',i+2,6,2,2)
    }
    for(const i of [3,w-12]){
      b('#201529',i,4,9,10)
      b('#795056',i+1,4,7,8)
      b('#c58b67',i+1,5,7)
      b('#ffda85',i+3,7,3,2)
    }
    return c.canvas
  }
  if(type==='passage'){
    masonry(0,0,w,10,4)
    masonry(2,10,w-4,9,2)
    // Recessed red runner and bronze clasps on the carrying beam.
    b('#592135',2,3,w-4,6)
    b('#b8443e',2,3,w-4,3)
    b('#cf8e53',2,8,w-4)
    for(let i=8;i<w-6;i+=18){
      b('#f0b76b',i,5,4,1)
      b('#dd984c',i+1,4,2,3)
    }
    return c.canvas
  }
  // Furniture, corbels and roof caps follow the same courses as the
  // collision solver, including the open space between the table legs.
  if(['table','shelf','cupboard'].includes(type)){
    for(const {left,right,top,bottom} of s.hull){
      const n=right-left,h=bottom-top
      b('#170f21',left,top,n,h)
      b('#663237',left+1,top+1,n-2,h-2)
      b('#b86437',left+1,top+1,n-3,2)
      b('#c57941',left+1,top+2,1,h-4)
      b('#32172b',right-3,top+3,2,h-4)
      if(h>=7){
        for(let i=left+3;i<right-8;i+=10){
          const v=top+3+rand(Math.min(4,h-4))
          b('#421b2a',i,v,3+rand(4))
          b('#ad593a',i+1,v-1,2+rand(4))
        }
      }
      if(!top){
        for(let x=3;x<w-5;x+=9){
          b('#8c4135',x,5,6)
          b('#ffcc70',x,4)
        }
      }else if(type==='cupboard'){
        for(let j=top+4;j<bottom-5;j+=23){
          b('#311a2c',left+5,j,n-10,18)
          for(let k=left+7;k<right-9;k+=7){
            const size=5+rand(8)
            const v=j+17-size
            const tint=['#31706a','#a0543f','#815164','#886341'][rand(4)]
            b(tint,k,v,5,size)
            b(tint,k+1,v-3,3,4)
            b('#d18c56',k+1,v-4,3,2)
            b('#ffd388',k+1,v-4)
            b('#efcf9d',k+1,v+2,3,2)
            b('#f9efcb',k,v+1,1,2)
            b('#36182877',k+4,v+1,1,size-1)
          }
          b('#d48947',left+4,j+18,n-8,2)
          b('#91402f',left+5,j+19,n-10)
        }
      }else if(type==='table'){
        b('#c3814a',left+1,bottom-5,n-2,3)
      }
    }
    if(type==='shelf'&&w>90){
      for(let x=12;x<w-8;x+=29){
        b('#281527',x-3,4,7,9)
        b('#97513c',x-2,4,5,7)
        b('#e69a54',x-2,5,5)
        b('#ffeaa0',x-1,7,2,2)
      }
    }
    return c.canvas
  }
  if(['balcony','tiles','chimney'].includes(type)){
    for(const row of s.hull){
      const {top,left,right,bottom}=row
      for(let y=top;y<bottom;y+=9)masonry(left,y,right-left,Math.min(9,bottom-y),top?2:4)
    }
    if(type==='tiles'){
      for(let k=1;k<w-2;k+=8){
        const n=Math.min(7,w-k-1)
        b('#893e43',k,2,n,6)
        b('#d17248',k,2,n,3)
        b('#ffad63',k,2,2,5)
        b('#4f2836',k,8,n)
      }
    }
    if(type==='chimney')for(let k=6;k<w-6;k+=8){
      b('#1c182f',k,14,5,22)
      b('#cc573a',k+1,18,3,16)
      b('#ffb344',k+1,26,2,7)
    }
    return c.canvas
  }
  function leaf(x,y,t){
    const d=rand(2)?1:-1
    b(vine[Math.max(0,t-1)],x-1,y,3,3)
    b(vine[t],x-1,y,3,2)
    b(vine[t+1],x+d,y)
    b(vine[t],x+d*2,y-1)
  }
  function bush(x,y,r){
    for(let i=0;i<r*3;i++){
      const dx=rand(2*r)-r
      const dy=Math.floor(Math.sqrt(r*r-dx*dx)*.72)
      const z=rand(dy+1)
      b(vine[0],x+dx-1,y-z,4,z+3)
    }
    for(let i=0;i<r*4;i++){
      const dx=rand(2*r)-r
      const dy=Math.floor(Math.sqrt(r*r-dx*dx)*.72)
      const z=rand(dy+1)
      leaf(x+dx,y-z,Math.min(5,Math.floor(z/r*5)+rand(2)))
    }
  }
  const tower=['tower','gate'].includes(type)
  const pillar=type==='pillar', ferry=type==='ferry',crack=type==='crack'
  const mid=Math.floor(w/2)
  function jewel(u,v,color){
    for(let i=-5;i<=5;i++){
      const n=6-Math.abs(i)
      b('#271b35',u-n,v+i,2*n+1)
      b(i<1?'#e1a361':'#985d49',u-n+1,v+i,2*n-1)
      if(n>2)b('#382443',u-n+2,v+i,2*n-3)
      if(n>3)b(color,u,v+i)
    }
  }
  const cold=vine===frost
  function arch(x,y,r,h,open){
    // A pointed opening with stepped voussoirs and an inset shadow.
    for(let i=-r;i<=r;i++){
      const d=Math.abs(i)
      const top=y+d+Math.round(d*d/r*.65)
      if(open)c.clearRect(x+i,top,1,y+h-top)
      b(open?'#3b35554a':stone[0],x+i,top,1,y+h-top)
      b(stone[0],x+i,top-5,1,9)
      b(stone[d%4?4:2],x+i,top-4,1,4)
      b(stone[d%4?5:3],x+i,top-4)
      b(stone[1],x+i,top,1,2)
      if(!open&&d<r-2){
        b(cold?'#304372':'#642e48',x+i,top+6,1,y+h-top-6)
        b(cold?'#5eaacf':'#e47a43',x+i,top+8,1,y+h-top-9)
        if(d%5===2)b(stone[0],x+i,top+5,1,y+h-top-5)
      }
    }
    for(const u of [x-r-2,x+r-1]){
      const v=y+Math.round(r*1.65)
      b(stone[0],u,v-1,4,h+y-v+1)
      b(stone[4],u+1,v,2,h+y-v)
      b(stone[5],u+1,v,1,h+y-v)
      block(u-1,v-2,6,5,4)
    }
    block(x-r-3,y+h,2*r+7,5,3)
  }
  if(type==='buttress'||type==='pier'||s.join){
    // Draw the two halves in the same coordinate system, starting at
    // the seam. The cornice and the vault underneath span both pieces.
    const wall=type==='buttress',pier=type==='pier',dir=s.dir||-s.join
    const metal=cold?['#415281','#77acce','#e4ffff']:['#874b45','#dc995a','#ffe8a3']
    c.save()
    if(dir<0){c.translate(w,0);c.scale(-1,1)}
    const base=wall?124:0
    const center=wall||pier?Math.floor(w/2):0
    const width=w-2
    for(const row of s.hull){
      const size=row.right-row.left
      const h=row.bottom-row.top
      const bands=Math.max(1,Math.round(h/9))
      for(let j=0;j<bands;j++){
        const y=Math.round(h*j/bands),end=Math.round(h*(j+1)/bands)
        const lip=row.top===0||row.top===base||row.top===61
        masonry(0,row.top+y,size,end-y,lip?4:row.top>=base+66?1:2)
      }
    }
    if(pier){
      // The short side of the arch hangs from the same chain as the old bridge.
      arch(center-2,18,6,20,false)
      for(let j=0;j<4;j++){
        block(0,10+j*9,4,9,3)
        b(metal[1],1,11+j*9,1,6)
        b(metal[2],1,11+j*9,1,2)
      }
      jewel(8,40,metal[2])
      bush(width-6,-1,6)
      for(let i=0;i<w;i++){
        b(vine[1],i,0,1,2+rand(4))
        b(vine[3+rand(2)],i,0,1,1+rand(3))
        b(vine[5+rand(2)],i,0)
      }
      for(let j=0;j<4;j++){
        const x=w-3-j*3,h=9+rand(22)
        for(let i=0;i<h;i++){
          if(cold){
            b(frost[3],x,4+i,i<h/2?2:1)
            b(frost[5],x,4+i)
          }else{
            const u=x+Math.round(Math.sin(i*.32+j)*1.5)
            b(vine[1],u,4+i,1,2)
            if(!rand(3))leaf(u,4+i,2+rand(3))
          }
        }
      }
      c.restore()
      return c.canvas
    }
    // Both halves form one divided window with a central pier.
    const v=base+24
    arch(10,v,6,34,false)
    b(stone[0],3,v+23,14,2)
    b(stone[0],0,base+16,3,50)
    b(stone[3],1,base+18,2,46)
    b(stone[4],0,base+66,w-10)
    if(wall){
      arch(center,21,Math.floor((width-9)/2),36,true)
      if(id===34){
        // A wheel of rose glass over the autumn standard.
        for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
          const r=Math.hypot(i,j),petal=Math.cos(8*Math.atan2(j,i))
          if(r>10)continue
          const color=r>9?stone[1]:r>8?metal[1]:r<2?metal[2]:
            petal<-.45?stone[1]:r<5?'#ffcd68':r<7?'#ee663b':'#9b2348'
          b(color,center+i,42+j)
        }
      }else if(cold){
        for(let j=0;j<5;j++){
          const len=6+rand(12)
          const dx=(j-2)*4
          for(let k=0;k<len;k++)b(k<4?'#ddffff':'#82dfed',center+dx,23+Math.abs(dx)+k,1+Number(k<len/2))
        }
      }
      if(id!==34)arch(center,79,6,33,false)
      for(const side of [0,width-4]){
        for(let j=0;j<12;j++){
          const top=16+j*9
          block(side,top,4,9,side?2:3)
          if(!side){
            b(metal[0],1,top+1,1,7)
            b(metal[1],1,top+1,1,5)
            b(metal[2],1,top+1,1,2)
          }
        }
      }
      for(const y of [10,61,124]){
        masonry(0,y,width,7,3)
        b(stone[5],1,y+1,width-2)
        b('#15142b99',0,y+7,width,3)
      }
      jewel(center,64,metal[2])
    }
    // Plant the ruin into a shared, chipped and overgrown foundation.
    const shade=c.createLinearGradient(0,base+23,0,base+102)
    shade.addColorStop(0,'#17173200')
    shade.addColorStop(1,'#111531cf')
    c.save()
    c.globalCompositeOperation='source-atop'
    b(shade,0,base+23,w,78)
    c.restore()
    bush(w-7,-2,wall?9:6)
    for(let j=0;j<w;j++){
      b(vine[1],j,0,1,2+rand(4))
      b(vine[3+rand(2)],j,0,1,1+rand(3))
      b(vine[5+rand(2)],j,0)
      if(!rand(4))b(vine[4],j,-2-rand(3),1,4)
    }
    for(const y of wall?[0,62,124,187]:[0,64]){
      const root=y>=base+60?Math.floor(w*.5):width-3
      for(let k=0;k<4;k++){
        const len=6+rand(y===62?40:32)
        for(let i=0;i<len;i++){
          const x=root+2-k*3+Math.round(Math.sin(i*.32+k)*1.6)
          b(vine[1],x,y+i,1,2)
          if(!rand(3))leaf(x,y+i,Math.max(1,4-Math.floor(i/9))+rand(2))
        }
      }
    }
    c.restore()
    return c.canvas
  }
  for(const [i,row] of s.hull.entries()){
    const x=row.left,width=row.right-x,y=row.top,h=row.bottom-y
    if(i===0){
      masonry(x,y,width,h,4)
      b(stone[6],1,1,w-2)
      b(stone[1],0,9,w)
    }else if((tower||type==='road')&&i===2){
      for(let j=0;j<h;j+=11)masonry(x,y+j,width,Math.min(11,h-j),2)
      for(let u=x+8;tower&&u<x+width-12;u+=31){
        const top=25+rand(4)
        b(stone[0],u,top,10,32)
        b(stone[0],u+2,top-3,6,3)
        b(stone[0],u+4,top-5,2,2)
        b(stone[4],u-1,top,1,32)
        b(stone[1],u+2,top+2,2,29)
        b(stone[4],u-2,top+32,14,2)
        if(id>=10){
          b('#d56140',u+4,top+5,3,18)
          b('#ffce66',u+4,top+7,2,13)
          b(stone[1],u,top+14,9,2)
        }
      }
      const shade=c.createLinearGradient(0,20,0,type==='road'?platforms[0].depth:y+h)
      shade.addColorStop(0,'#14193200')
      shade.addColorStop(1,'#111831d9')
      b(shade,x,y,width,h)
    }else if(pillar&&i===2){
      for(let j=0;j<h;j+=8){
        block(x,y+j,width,8,3)
        b(stone[5],x+3,y+j+1,2,6)
        b(stone[1],x+width-6,y+j+1,3,7)
      }
    }else{
      masonry(x,y,width,h,i===1?3:i<4?2:1)
      if(i===1)b(stone[1],x,y,width)
    }
  }
  if(type==='vault'){
    const lip=s.hull.at(-1)
    const center=Math.floor((lip.left+lip.right)/2)
    for(const row of s.hull.slice(2)){
      const shade=row===lip?stone[5]:stone[3]
      b(shade,row.left+1,row.bottom-2,row.right-row.left-2)
      b(stone[0],row.left,row.bottom-1,row.right-row.left)
    }
    if(s.depth>50){
      for(const x of [center-26,center,center+26])arch(x,20,9,33,true)
      jewel(w-8,12,'#ffe3a3')
      bush(20,-1,12)
      bush(35,-1,6)
    }else{
      for(const x of [center-18,center+18])arch(x,15,6,16,true)
      jewel(center,23,'#ffe3a3')
      bush(w-20,-1,9)
    }
    // Keep the passage clear, with ivy framing the stepped stone soffit.
    for(const side of [-1,1]){
      for(let j=0;j<3;j++){
        const x=side<0?5+j*4:w-6-j*4
        const length=11+rand(14)
        for(let i=0;i<length;i++){
          const u=x+Math.round(Math.sin(i*.35+j)*2)
          b(vine[1],u,i,1,2)
          if(!rand(3))leaf(u,i,2+rand(3))
        }
      }
    }
  }
  if(pillar)jewel(mid,17,'#ffe2a1')
  if(type==='isle'||type==='crown')jewel(mid,16,vine===frost?'#86f9ff':'#ffe681')
  if(type==='bridge'){
    for(const u of [6,w-9]){
      b('#38243a',u-1,6,5,9)
      b('#b3734d',u,6,3,8)
      b('#ffcf89',u,7,3)
      b('#6c4046',u+1,10)
    }
    for(let j=8;j<w-8;j++){
      const y=16+Math.round(Math.sin(Math.PI*(j-8)/(w-16))*9)
      b('#25192e',j,y,1,3)
      b(j%3?'#ae754f':'#e0af78',j,y)
    }
  }
  if(ferry){
    jewel(mid,14,'#8efffd')
    for(let j=0;j<4;j++){
      b('#c79365',mid-8-j*2,12-j,2,2)
      b('#c79365',mid+7+j*2,12-j,2,2)
    }
  }
  if(type==='spring'){
    // Enamel wings flank a gold arrow inlaid in the stone.
    b('#231635',0,0,w,5)
    for(let i=1;i<w-1;i+=4){
      b('#963481',i,1,3,3)
      b('#ff92df',i,1,3)
    }
    for(const dir of [-1,1]){
      c.save()
      c.translate(mid,14)
      c.scale(dir,1)
      for(let j=0;j<3;j++){
        for(let i=0;i<12-j*3;i++){
          const y=j*4-Math.floor(i*.55)-2
          b('#271535',4+i,y-1,2,6)
          b('#af5bb0',4+i,y,1,4)
          b('#ffd2e7',4+i,y,1,2)
          b('#fff8d3',4+i,y)
        }
      }
      c.restore()
    }
    jewel(mid,16,'#fff6bb')
    for(let i=-5;i<=5;i++){
      const y=4+Math.abs(i)
      b('#341633',mid+i,y-1,1,6)
      b('#ff9a37',mid+i,y,1,4)
      b('#fffcb8',mid+i,y,1,2)
    }
    return c.canvas
  }
  if(type==='ice'){
    // A continuous polished lip distinguishes slippery shelves from snowy stone.
    b('#15284d',0,0,w,10)
    b('#326eb2',1,1,w-2,7)
    for(let x=1;x<w-1;x++){
      const facet=(x*3+id)%17
      b(facet<6?'#86eaff':'#45c7e9',x,1,1,3+rand(3))
      b('#aeffff',x,1,1,1+rand(2))
      if(facet<4)b('#e6ffff',x,3+facet)
    }
    b('#f1ffff',0,0,w)
    for(let x=3;x<w-2;x+=4+rand(6)){
      const len=4+rand(12)
      b('#17325a',x-2,7,5,4)
      b('#3e95d8',x-1,6,3,len)
      b('#79e4ff',x,5,1,len+4)
      b('#e5ffff',x-1,7,1,Math.floor(len*.6))
    }
    return c.canvas
  }
  if(w<=22&&!crack){
    b('#f9b350',1,1,w-2,2)
    b('#fff5b4',0,0,w)
    b('#ffdc71',1,3,2,3)
    b('#ffdc71',w-3,3,2,3)
    return c.canvas
  }
  for(let x=2;x<w;x+=3+rand(12)){
    let len=4+rand(9)
    if(crack||ferry||type==='bridge'||type==='vault')len=4+rand(6)
    else if(rand(4)===0)len+=12+rand(21)
    for(let y=2;y<len;y++){
      const u=x+Math.round(Math.sin(y*.32))
      b(vine[1],u,y,1,2)
      if(rand(3)===0)leaf(u,y,1+rand(3))
    }
  }
  if(type==='gate'){bush(8,-1,22);bush(26,-2,14);bush(77,0,9)}
  for(let x=2;!crack&&x<w-2;x+=16+rand(32)){
    if(rand(2))bush(x,-1,3+rand(6))
  }
  for(let x=0;x<w;x++){
    b(vine[1],x,0,1,2+rand(4))
    b(vine[3+rand(2)],x,0,1,1+rand(3))
    b(vine[5+rand(2)],x,0)
    if((!crack||w>22)&&rand(3)===0){
      const len=1+rand(5)
      b(vine[3+rand(2)],x,-len,1,len)
      b(vine[5],x+1,-len-1)
      if(rand(6)===0){
        const color=['#ff857e','#fff4ba','#ffc34b'][rand(3)]
        b(color,x-1,-len-2,3)
        b(color,x,-len-3,1,3)
        b('#ffe354',x,-len-2)
      }
    }
  }
  if(crack){
    b('#843648',0,0,w,4)
    b('#f26b3c',0,0,w,2)
    b('#ffda82',0,0,w)
    for(const u of [Math.floor(w*.25),Math.floor(w*.65)]){
      for(let j=0;j<15;j++){
        const dx=u+Math.round(Math.sin(j*.76)*1.6)+Math.floor(j/6)
        b('#211833',dx-1,j,3)
        b('#f2884b',dx,j)
        if(j>5&&j<10)b('#462439',dx+j-5,j)
      }
    }
  }
  return c.canvas
}
// Shadow, recess, face, bevel and glints. The first lit pixels stay at
// the collision height, even where individual stones have chipped corners.
const edges={
  stone:['#1b1529','#624257','#a17170','#dfab80','#ffe2a5'],
  tiles:['#29152a','#78343b','#ad5140','#e38954','#ffce83'],
  wood:['#1f1021','#633038','#9c5036','#d88444','#ffd484'],
  carpet:['#24132a','#762640','#af393a','#dd7741','#ffd17a'],
  grass:['#162432','#294932','#629540','#a8ca53','#ffed93'],
  earth:['#281825','#643d36','#975738','#c88854','#f4c783'],
  ice:['#101e3d','#326aa9','#47bcd8','#95eeff','#eaffff'],
  ferry:['#102137','#286065','#39958b','#69d9be','#d5fff2'],
  spring:['#301437','#7e376e','#c24b93','#ff89cc','#ffe2f1'],
  crack:['#291427','#79333a','#bc4833','#f27d44','#ffce7e']
}
function finish(c,start,y,w,kind,id){
  const rand=seed(437+id*173+start)
  let colors=edges[kind]
  if(kind==='grass'&&id>0){
    const h=START-platforms[id].y
    const leaves=h>=6300?orchid:h>=5065?frost:h>=3746?jade:h>=2458?frost:h>=974?autumn:grass
    colors=[leaves[0],leaves[1],leaves[3],leaves[5],leaves[6]]
  }
  const b=(k,x,v,n=1,h=1)=>box(c,colors[k],start+x,y+v,n,h)
  b(0,0,-1,w,5)
  if(kind==='earth'||kind==='grass'){
    const green=kind==='grass'
    for(let i=0;i<w;i++){
      const depth=2+rand(3)
      b(1,i,0,1,depth+1)
      b(2,i,0,1,depth)
      b(rand(4)?3:4,i,0,1,1+rand(2))
      if(green&&!rand(5)){
        const height=1+rand(3)
        b(2,i,-height,1,height+1)
        b(3+rand(2),i,-height)
      }else if(!green&&!rand(5))b(1+rand(3),i,2,1+rand(2))
    }
    return
  }
  for(let x=0;x<w;){
    const wood=kind==='wood'
    let n=kind==='tiles'?8:wood?16+rand(12):7+rand(8)
    if(w-x<n+5)n=w-x
    const end=x+n-1
    b(1,x,0,n,4)
    b(2,x,0,n-1,3)
    b(3,x+1,0,n-2)
    b(4,x+1+rand(2),0,2+rand(Math.floor(n/3)))
    b(3,x,1,1+rand(2))
    b(1,end-1,2)
    if(wood){
      b(3,x+3,1,n-7)
      b(1,x+4+rand(3),2,Math.floor(n/3))
      b(4,end-2,1)
      b(0,end-2,2)
    }else if(kind==='tiles'){
      b(3,x+1,1,2,3)
      b(4,x+1,1)
    }else if(kind==='ice'){
      for(let j=0;j<3;j++)b(j===1?4:3,x+2+j,3-j,2)
    }else if(kind==='spring'||kind==='ferry'||kind==='carpet'){
      const m=x+Math.floor(n/2)
      b(1,m-1,1,3,3)
      b(3,m-1,2,3)
      b(4,m,1,1,2)
    }else{
      b(3,x+2+rand(n-4),1,2)
      b(rand(2)?1:3,x+1+rand(n-3),2)
      if(!rand(3))b(1,end-1,0,1,2)
    }
    x+=n
  }
}
function ledge(s){
  const image=ruin(s)
  const c=image.getContext('2d')
  c.setTransform(1,0,0,1,20,40)
  finish(c,0,0,s.w,surface(s),s.id)
  if(s.type==='crack')for(const u of [.25,.65]){
    const x=Math.floor(u*s.w)
    box(c,'#331524',x-1,0,2,2)
    box(c,'#331524',x,2,2,2)
    box(c,'#ffb25d',x+2,2)
  }
  return image
}
const art=new Map(terrain.map(s=>[s,ledge(s)]))
for(const room of interiors)for(const s of room.steps.slice(1))art.set(s,ledge(s))

// Extend the starting platform's courses across the road without recesses
// at the sides. The wall continues down past the view from the lower steps.
export function drawRoad(c,{x,y,end,type}){
  const gate=platforms[0],w=end-x,depth=c.canvas.height-y
  const hull=gate.hull.map(({top,bottom})=>({
    top,bottom:bottom===gate.depth?depth:bottom,left:0,right:w
  }))
  const road=ruin({...gate,type:'road',w,depth,hull})
  c.drawImage(road,x-20,y-40)
  if(type==='road'){
    let left=x
    for(const [limit,kind] of path){
      const right=Math.min(limit,end)
      finish(c,left,y,right-left,kind,0)
      left=right
    }
  }
}

// Hang the return bridge from the tower, behind the path of the jump.
// The same attachment points are used on the mirrored ruins.
function suspension(c,s,t){
  const bridge=platforms[s.base+1]
  const anchor=s.dir>0?bridge.x+bridge.w-8:bridge.x+8
  const span=Math.abs(s.face-anchor)
  const cold=START-s.y>=2458
  const jade=['#15213c','#153c51','#166463','#29a879','#66dfaa','#c0ffbc','#ffe693']
const orchid=['#1b1638','#472965','#753a8f','#ac5bbb','#e893e3','#ffcced','#ffe8ae']
const autumn=s.id===34
  const light=cold?'#c2ffff':'#ffdf85'
  const b=(...args)=>box(c,...args)
  c.save()
  c.translate(s.face,s.y)
  c.scale(s.dir,1)
  for(let i=0;i<=span;i++){
    const u=i/span
    const y=64+Math.round(4*u*(1-u)*(autumn?19:14)-(s.pair?14*u:0))
    b('#282041',-i,y,1,3)
    b(i%4===0?'#42314e':i%4===1?'#e1ab76':'#977061',-i,y+1)
    if(i>8&&i<span-6&&i%12===0){
      for(let j=0;j<8;j++){
        const x=-i-3+Math.floor(j/2)+Math.round(j*.2*Math.sin(t*4+i))
        const w=7-2*Math.floor(j/2)
        b(j===1?light:cold?'#3e5b97':autumn?'#bb303f':'#386059',x,y+3+j,w)
      }
    }
  }
  const x=Math.floor(s.w/2)
  if(autumn){
    b('#2c1b34',x-11,71,22,4)
    b('#f9b555',x-10,72,20)
    for(let i=-8;i<=8;i++){
      const h=32+Math.abs(i)+Math.floor(Math.sin(i*37)*2)
      for(let j=0;j<h;j++){
        const u=x+i+Math.round(j*j*.0016*Math.sin(t*3-j*.17))
        const gold=Math.abs(i)===7||j===h-3||Math.abs(i)+Math.abs(j-14)===5||(!i&&j>10&&j<18)
        b(gold?light:Math.abs(i)===8?'#541d36':(i+10)%7<3?'#a21c3b':'#df3838',u,74+j)
      }
    }
  }else if(cold){
    const y=43+Math.round(2*Math.sin(t*2))
    for(let j=-10;j<=10;j++){
      const w=Math.round((10-Math.abs(j))*.54)
      b('#1c3966',x-w-1,y+j,w*2+3)
      b('#3675d6',x-w,y+j,w*2+1)
      b(j>1?'#58bced':'#8cfaff',x-w,y+j,w+1)
      b('#efffff',x-w,y+j)
    }
  }else{
    const swing=Math.round(Math.sin(t*2)*2)
    b('#382242',x-1,24,3,14)
    for(let j=0;j<15;j++){
      const w=j<3?j+2:j<10?5:j<13?6:8
      const dx=x+Math.round(swing*j/14)
      b('#43223a',dx-w,35+j,w*2+1)
      b(j===10||j===13?light:'#bc6937',dx-w+1,35+j,w*2-1)
      b('#ffe685',dx-w+2,35+j,2)
    }
    b('#54213b',x+swing-2,50,5,3)
    b(light,x+swing-1,50,2,2)
  }
  c.restore()
}

// One or two inlaid diamonds mark the order of the two faces.
function reboundGems(c,s,p){
  const first=s.type==='buttress'
  const lit=p.strike===s.id&&p.elapsed-p.struckAt<.22||!first&&p.strike===s.pair
  const x=s.face+s.dir*3
  const tone=first?'#ffbf57':'#7ceaff'
  const edge=first?'#bd6339':'#438bbd'
  const light=lit?'#fffbd9':tone
  for(const height of first?[76]:[16,28]){
    const y=s.y+height
    for(let i=-5;i<=5;i++){
      const r=Math.floor((5-Math.abs(i))*.8)
      box(c,stone[0],x-r-1,y+i,r*2+3)
      box(c,edge,x-r,y+i,r*2+1)
      if(r)box(c,light,x-r+1,y+i,r*2-1)
    }
    box(c,'#fff9cf',x-1,y-2,2,3)
    if(lit){
      box(c,tone,x-7,y,15)
      box(c,'#fffad9',x,y-6,1,13)
    }
  }
}

export function drawPlatform(c,s,p){
  const x=Math.round(leftAt(s,p.elapsed)),y=s.y
  if(s.type==='spring'){
    const charge=p.on===s?p.charge:0
    for(let i=0;i<8;i++){
      const t=(p.elapsed*1.35+i*.375)%1
      const u=x+3+(i*13)%(s.w-6)
      const v=y-t*(19+charge*17)
      box(c,'#f68ce4',u,v,1,3)
      if(t<.65)box(c,'#fff9c8',u-1,v+1,3)
    }
  }
  if(s.type==='ice'){
    const u=(p.elapsed*.68+s.id*.31)%1
    if(u<.5){
      const dx=x+Math.round(s.w*(u*1.6+.1))
      const r=Math.round(3*Math.sin(u*2*Math.PI))
      box(c,'#eeffff',dx-r,y-2,2*r+1)
      box(c,'#eeffff',dx,y-2-r,1,2*r+1)
    }
    if(p.on===s&&Math.abs(p.slide)>15){
      for(let j=0;j<5;j++){
        const f=(j*.2+p.elapsed*3)%1
        box(c,'#cbfaff',p.x-p.slide*f*.3,y-1-Math.sin(f*3)*4,2,1)
      }
    }
  }
  if(s.travel){
    // Drifting sparks mark the moving keystone.
    for(let i=0;i<5;i++){
      const phase=(p.elapsed*1.1+i*.2)%1
      const u=x+s.w/2+Math.sin(phase*5+i)*phase*12
      c.globalAlpha=1-phase
      box(c,'#adfffe',u,y+20+phase*12,2,2)
    }
    c.globalAlpha=1
  }
  if(s.type==='crack'){
    const age=breakAge(p,s)
    if(missing(p,s)){
      const fall=age-BREAK_TIME
      if(fall<.55){
        c.globalAlpha=1-fall/.55
        for(let i=0;i<s.w;i+=5){
          const dx=i-s.w/2
          box(c,i%2?stone[2]:stone[4],x+i+dx*fall,y+(190+i%7*29)*fall*fall,4,6)
        }
        c.globalAlpha=1
      }
      return
    }
    if(age>=0&&age<BREAK_TIME){
      const shake=Math.round(Math.sin(age*62)*age*2)
      c.drawImage(art.get(s),x-20+shake,y-40)
      for(let i=0;i<age*8;i++)box(c,'#ffb873',x+4+(i*11)%(s.w-8),y+13+(age*34+i*3)%14,2,2)
      return
    }
  }
  c.drawImage(art.get(s),x-20,y-40)
  if(s.type==='buttress')suspension(c,s,p.elapsed)
  if(s.pair)reboundGems(c,s,p)
}

export function banner(c,x,y,t){
  const b=(...args)=>box(c,...args)
  b('#261b33',x-2,y-66,4,66)
  b('#a85b3e',x-1,y-66,2,65)
  b('#ffd279',x,y-66,1,65)
  for(let i=-5;i<=5;i++){
    const w=3-Math.floor(Math.abs(i)*.6)
    b('#603145',x-w-1,y-68+i,2*w+2)
    b(i>2?'#ee9235':'#ffd765',x-w,y-68+i,w*2)
  }
  b('#fff5b0',x-1,y-71,1,5)
  for(let i=0;i<43;i++){
    const h=y-62+Math.round((1-Math.exp(-i/9))*(2.5*Math.sin(i/6-t*3)+i/11))
    const u=x-i-2,edge=Math.max(0,i-29)
    let k=Math.floor(Math.sin(i/6-t*3+1)*1.6)+2
    for(let j=0;j<25;j++){
      if(j>=12-Math.floor(edge*.8)&&j<=12+Math.floor(edge*.8)&&edge>0)continue
      let col=['#7b1635','#ac1b38','#d52a3e','#f64138'][k]
      if(j===1||j===22||i===2)col='#ffa33e'
      if(j===24||j===0)col='#651731'
      const dx=Math.abs(i-16),dy=Math.abs(j-12)
      if(dx+dy===7 || dx+dy===8 || (dx<=1&&dy<5) || (dy===0&&dx<=10))col='#ffdc78'
      b(col,u,h+j)
    }
  }
  for(const z of [65,36,9,5])b('#ffc663',x-3,y-z,6,2)
}
