import test from 'node:test'
import assert from 'node:assert/strict'
import {newRun,step,platforms,summit,meters,DT,CHARGE,leftAt,missing,BREAK_TIME,W,H,HEIGHT,RADIUS,terrain,walls,birds,birdAt,START,overlaps,toggleFlight,standUp,RISE_TIME,FALL_TIME} from './climb.js'

const max=Math.round(CHARGE/DT)
function tick(p,n,dir=0,hold=false){
  for(let i=0;i<n;i++)step(p,dir,hold)
}
function attempt(origin,target,charge){
  const trial={...origin}
  const wall=walls.find(w=>w.base===origin.on.id)
  const dir=wall?.dir??Math.sign(target.x+target.w/2-trial.x)
  let bounced=false
  let rebound=false
  const check=id=>{
    if(id==='ricochet'&&wall&&!rebound)rebound=true
    else if(['bump','ricochet','ceiling','bird','break'].includes(id))bounced=true
  }
  for(let n=0;n<charge;n++)step(trial,dir,true,check)
  if(trial.on)step(trial,dir,false,check)
  if(trial.jumps!==origin.jumps+1)return
  while(!trial.on&&!trial.lost&&!bounced){
    step(trial,0,false,check)
    if(trial.vy>0&&trial.y>target.y)return
  }
  if(!bounced&&(!wall||rebound)&&trial.on===target)return trial
}
function reach(p,target){
  const dir=Math.sign(target.x+target.w/2-p.x)
  // Vary the wait for moving platforms, and try walking in either direction.
  for(let wait=0;wait<=480;wait+=16){
    let best,score=Infinity
    for(const walk of [dir,-dir]){
      const origin={...p}
      tick(origin,wait)
      if(origin.on!==p.on)continue
      for(let ticks=0;origin.on&&ticks<200;ticks+=3){
        for(let charge=max;charge>=20;charge-=2){
          const trial=attempt(origin,target,charge)
          if(!trial)continue
          const error=Math.abs(trial.x-leftAt(target,trial.elapsed)-target.w/2)
          if(error<target.w/2-4&&error+ticks*.045<score){
            best=trial
            score=error+ticks*.045
            if(score<2)return trial
          }
        }
        tick(origin,3,walk)
      }
    }
    if(best)return best
    if(!target.travel&&!p.on.travel&&!birds.some(b=>Math.abs(START-p.y-b.height)<120))return
  }
}

test('Se puede subir todo el recorrido con un rebote en cada muro y saltos directos en el resto',()=>{
  for(const delay of [0,.65,1.95,3.9]){
    let p=newRun()
    tick(p,Math.round(delay/DT))
    let small=0
    for(const target of platforms.slice(1)){
      const next=reach(p,target)
      assert.ok(next,'Salto imposible de '+p.on.id+' a '+target.id+' con espera '+delay)
      if(next.power<.55)small++
      p=next
    }
    assert.ok(small>=10)
    assert.ok(p.won&&!p.assisted)
    assert.equal(p.peak,meters(summit.y))
    assert.equal(p.jumps,platforms.length-1)
  }
})
test('Salta a plena carga sin repetir mientras siga pulsada',()=>{
  const p=newRun()
  tick(p,max-1,1,true)
  assert.ok(p.on&&p.charging)
  step(p,1,true)
  assert.equal(p.on,null)
  assert.equal(p.power,1)
  tick(p,220,0,true)
  assert.equal(p.on,platforms[1])
  assert.equal(p.jumps,1)
  assert.equal(p.charging,false)
  step(p,0,false)
  tick(p,max,0,true)
  assert.equal(p.jumps,2)
})
test('Soltar antes permite saltar menos y conserva la dirección',()=>{
  const p=newRun()
  tick(p,34,1,true)
  step(p,0,false)
  assert.ok(p.vx>0&&p.power<.5)
  const vx=p.vx
  tick(p,5,-1,false)
  assert.equal(p.vx,vx)
})
test('La caída al vacío termina la partida sin crear suelo',()=>{
  const p=newRun()
  tick(p,300,1)
  assert.ok(p.lost&&p.y>H)
  assert.equal(p.on,null)
  const before={...p}
  tick(p,200,-1,true)
  assert.deepEqual(p,before)
  assert.equal(newRun().lost,false)
})
test('Las losas se rompen incluso al cargar y después reaparecen',()=>{
  const p=newRun(),s=platforms.find(s=>s.type==='crack')
  Object.assign(p,{x:s.x+5,y:s.y,on:s,cracks:{[s.id]:0}})
  tick(p,Math.round((BREAK_TIME-.2)/DT))
  tick(p,30,1,true)
  assert.ok(!p.on&&!p.charging&&missing(p,s))
  assert.ok(!missing({...p,elapsed:5},s))
})
test('El caballero se desplaza junto con la plataforma móvil',()=>{
  const p=newRun(),s=platforms.find(s=>s.travel)
  Object.assign(p,{x:leftAt(s,0)+12,y:s.y,on:s})
  tick(p,50,0,true)
  assert.ok(Math.abs(p.x-leftAt(s,p.elapsed)-12)<.001)
})

test('La cara inferior de cada bloque detiene el casco, incluso en los escalones',()=>{
  for(const s of terrain){
    for(const row of s.hull){
      const offset=row.left+1
      const bottom=Math.max(...s.hull.filter(r=>r.left<offset+RADIUS&&r.right>offset-RADIUS).map(r=>r.bottom))
      const head=s.y+bottom
      const p={...newRun(),on:null,protectedTime:DT*2,x:leftAt(s,0)+offset,y:head+HEIGHT+1,vy:-310}
      const events=[]
      step(p,0,false,event=>events.push(event))
      assert.ok(events.includes('ceiling'),'Techo '+s.id+' a '+offset)
      assert.equal(p.y,head+HEIGHT)
      assert.ok(p.vy>0&&!overlaps(p,s))
    }
  }
})
test('El lateral de una torre desvía el salto y conserva el ascenso',()=>{
  const s=platforms[1]
  const p={...newRun(),on:null,x:s.x-RADIUS-1,y:s.y+8,vx:190,vy:-250}
  const events=[]
  step(p,0,false,event=>events.push(event))
  assert.ok(events.includes('ricochet'))
  assert.ok(p.vx<0&&p.vy<0&&!overlaps(p,s))
})
test('Los tres muros centrales y los dos laterales permiten rebotar hasta el saliente',()=>{
  assert.equal(walls.filter(w=>w.x>120&&w.x+w.w<520).length,3)
  assert.equal(walls.length,5)
  for(const w of walls){
    assert.ok(w.base>5)
    const on=platforms[w.base]
    const p={...newRun(),on,x:w.face-w.dir*32,y:on.y}
    const events=[]
    tick(p,max,w.dir,true)
    while(!p.on&&!p.lost)step(p,0,false,id=>events.push(id))
    assert.ok(events.includes('ricochet'))
    assert.equal(p.on?.id,on.id+1)
  }
})
test('Todas las plataformas tienen una superficie plana de extremo a extremo',()=>{
  for(const s of platforms){
    const top=s.hull[0]
    assert.equal(top.left,0)
    assert.equal(top.right,s.w)
    assert.equal(top.top,0)
    const p={...newRun(),on:s,protectedTime:2,x:leftAt(s,0)+2,y:s.y}
    tick(p,Math.floor((s.w-4)/(94*DT)),1)
    assert.equal(p.on,s)
    assert.equal(p.y,s.y)
  }
})
test('Las plataformas móviles dejan sitio al caballero junto a las torres',()=>{
  for(const s of platforms.filter(o=>o.travel)){
    for(const d of terrain){
      if(s===d||s.y>d.y+d.depth+HEIGHT||s.y+s.depth+HEIGHT<d.y)continue
      const gap=Math.max(s.x-d.x-d.w,d.x-s.x-s.w)-s.travel-(d.travel||0)
      assert.ok(gap>=RADIUS*2,'Estrechamiento entre '+s.id+' y '+d.id)
    }
  }
})

test('Una caída deja al caballero en el suelo hasta pulsar A, D, W o S',()=>{
  for(const key of ['KeyA','KeyD','KeyW','KeyS']){
    const p={...newRun(),y:platforms[0].y-90,fromY:platforms[1].y,on:null,vy:165}
    const events=[]
    while(!p.on&&!p.lost)step(p,0,false,id=>events.push(id))
    assert.ok(p.down&&events.includes('crash'))
    tick(p,Math.ceil(FALL_TIME/DT)+30,1,true)
    assert.equal(p.x,105)
    assert.ok(!standUp(p,'Space')&&p.down&&!p.rising)
    assert.ok(standUp(p,key))
    tick(p,12)
    assert.ok(p.rising>0&&p.down)
    tick(p,Math.ceil(RISE_TIME/DT))
    assert.ok(!p.down&&!p.rising)
    step(p,1,false)
    assert.ok(p.x>105)
  }
})
test('La salida vuelve a la torre de la derecha sin flechas',()=>{
  const p=newRun()
  tick(p,max,1,true)
  while(!p.on&&!p.lost)step(p,0,false)
  assert.equal(p.on,platforms[1])
  assert.equal(p.down,false)
})
test('F2 permite volar, flotar y retomar el ascenso sin quedar dentro de la piedra',()=>{
  const p=newRun()
  tick(p,15,1,true)
  toggleFlight(p)
  assert.ok(p.flying&&p.assisted&&!p.charging&&!p.on)
  for(let i=0;i<120;i++)step(p,0,false,undefined,-1)
  assert.equal(p.y,platforms[0].y-240)
  tick(p,60,1)
  assert.equal(p.x,225)
  const y=p.y
  tick(p,80)
  assert.equal(p.y,y)
  for(let i=0;i<110;i++)step(p,0,false,undefined,1)
  assert.ok(overlaps(p,platforms[1]))
  toggleFlight(p)
  assert.ok(!p.flying&&!overlaps(p,platforms[1]))
  step(p,0,false)
  assert.equal(p.on,platforms[1])
  assert.ok(!newRun().assisted)
})
test('El viento empuja al cargar y durante el salto, solo en su zona',()=>{
  const on=platforms.find(s=>START-s.y===1948)
  const p={...newRun(),on,x:on.x+10,y:on.y}
  tick(p,60,0,true)
  assert.ok(Math.abs(p.x-on.x-15)<.01)
  tick(p,18)
  assert.ok(!p.on&&p.vx>10)
  const start=newRun()
  tick(start,60,0,true)
  tick(start,18)
  assert.equal(start.x,105)
})
test('El hielo conserva la inercia del aterrizaje y deja frenar a contramano',()=>{
  for(const s of platforms.filter(s=>s.type==='ice')){
    const p={...newRun(),on:null,x:s.x+5,y:s.y-1,fromY:s.y+40,vx:170,vy:180}
    step(p,0,false)
    assert.equal(p.on,s)
    const brake={...p},x=p.x
    tick(p,22,0,true)
    tick(brake,22,-1)
    assert.ok(p.x>x+6&&p.slide>0&&brake.slide<0&&brake.x<p.x)
    tick(p,11,1,true)
    step(p,1,false)
    assert.ok(!p.on&&p.vx>0)
  }
})
test('El cuerpo del halcón interrumpe la carga y empuja solo una vez por pasada',()=>{
  const on=platforms.find(s=>START-s.y===1280)
  const bird=birds.find(b=>b.height===1295)
  const elapsed=(W+40-on.x-22-bird.phase)/Math.abs(bird.speed)
  const {x}=birdAt(bird,elapsed)
  const p={...newRun(),on,x,y:on.y,elapsed,charging:true,charge:.35}
  const events=[]
  for(let i=0;i<8;i++)step(p,0,true,id=>events.push(id))
  assert.deepEqual(events,['bird'])
  assert.ok(!p.on&&!p.charging&&p.vx<0)
  const safe={...newRun(),on:null,x,y:on.y-40,elapsed}
  step(safe,0,false,id=>events.push(id))
  assert.deepEqual(events,['bird'])
})
test('Los doce últimos apoyos se rompen y la corona está sobre suelo firme',()=>{
  const finish=platforms.slice(-13,-1)
  assert.ok(finish.every(s=>s.type==='crack'))
  assert.ok(finish.some(s=>s.w<=14))
  assert.equal(summit.type,'crown')
})
