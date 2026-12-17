// Integer-pixel primitives for scenery and small reusable sprites.
export function box(c,color,x,y,w=1,h=1){
  c.fillStyle=color
  c.fillRect(Math.round(x),Math.round(y),w,h)
}
export function line(c,color,x,y,u,v,size=1){
  const n=Math.max(Math.abs(u-x),Math.abs(v-y),1)
  c.fillStyle=color
  for(let i=0;i<=n;i++)c.fillRect(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),size,size)
}
export function disk(c,color,x,y,r){
  c.fillStyle=color
  for(let j=-r;j<=r;j++){
    const dx=Math.round(Math.sqrt(r*r-j*j))
    c.fillRect(Math.round(x)-dx,Math.round(y)+j,dx*2+1,1)
  }
}
export function tile(radius,draw){
  const c=document.createElement('canvas').getContext('2d')
  c.canvas.width=c.canvas.height=radius*2+1
  c.translate(radius,radius)
  draw(c)
  return c.canvas
}
export function stamp(c,image,x,y,angle=0){
  const r=(image.width-1)/2
  c.save()
  c.translate(Math.round(x),Math.round(y))
  c.rotate(angle)
  c.drawImage(image,-r,-r)
  c.restore()
}
const halos=new Map()
export function glow(c,x,y,r,color,strength){
  if(!halos.has(color))halos.set(color,tile(48,g=>{
    const light=g.createRadialGradient(0,0,0,0,0,48)
    light.addColorStop(0,color)
    light.addColorStop(1,color+'00')
    box(g,light,-48,-48,96,96)
  }))
  const alpha=c.globalAlpha
  c.globalAlpha=alpha*strength
  c.drawImage(halos.get(color),Math.round(x)-r,Math.round(y)-r,2*r,2*r)
  c.globalAlpha=alpha
}
