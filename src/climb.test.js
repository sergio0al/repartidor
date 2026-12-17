import test from 'node:test'
import assert from 'node:assert/strict'
import {flags,teleport,RESPAWN_TIME,RETURN_LAND} from './climb.js'
import {gallop,dismount} from './gallop.js'
import {newTrack,recordInput,newGhost,advanceGhost,finishRun,loadBest,clockText} from './ghost.js'
import {demoTrack} from './ghost-demo.js'
import {menuLayout,moveSelection,menuFrame} from './menu.js'
import {command} from './admin.js'
import {newRun,discover,step,platforms,summit,meters,DT,CHARGE,leftAt,missing,BREAK_TIME,W,H,HEIGHT,RADIUS,terrain,walls,birds,birdAt,START,overlaps,toggleFlight,standUp,RISE_TIME,FALL_TIME} from './climb.js'

test('El cielo cubre el cambio de escena tanto al comenzar como al volver al menú',()=>{
  for(const returning of [false,true]){
    let prev=menuFrame(0,returning)
    assert.equal(prev.opacity,0)
    assert.ok(!prev.switched&&!prev.done)
    for(let tick=1;tick<=240;tick++){
      const frame=menuFrame(tick*DT,returning)
      assert.ok(frame.opacity>=0&&frame.opacity<=1)
      assert.ok(frame.switched?frame.opacity<=prev.opacity:frame.opacity>=prev.opacity)
      assert.ok(returning?frame.skyAge<=prev.skyAge:frame.skyAge>=prev.skyAge)
      if(frame.switched!==prev.switched){
        assert.equal(frame.opacity,1)
        assert.equal(prev.opacity,1)
      }
      if(frame.done)assert.equal(frame.opacity,0)
      prev=frame
    }
    assert.ok(prev.switched&&prev.done)
  }
})
test('El menú mantiene sus cinco opciones y el teclado salta los modos bloqueados',()=>{
  const {items}=menuLayout(1280,720)
  assert.deepEqual(items.map(item=>item.text),[
    'Comenzar partida','Modo fantasma','Crear sala','Clasificaciones','Salir del juego'
  ])
  assert.deepEqual(items.filter(item=>item.locked).map(item=>item.id),['ghost','ranking'])
  assert.equal(moveSelection(items,'start',1),'room')
  assert.equal(moveSelection(items,'room',1),'exit')
  assert.equal(moveSelection(items,'exit',1),'start')
  assert.equal(moveSelection(items,'start',-1),'exit')
  assert.equal(moveSelection(items,'exit',-1),'room')
  for(const dir of [-1,1])assert.equal(moveSelection(menuLayout(1280,720,true).items,'menu',dir),'menu')
})
test('Al desbloquear la sombra se puede elegir con las flechas y los demás modos siguen cerrados',()=>{
  const {items}=menuLayout(1280,720,false,true)
  assert.deepEqual(items.filter(item=>item.locked).map(item=>item.id),['ranking'])
  assert.equal(moveSelection(items,'start',1),'ghost')
  assert.equal(moveSelection(items,'room',-1),'ghost')
  assert.equal(moveSelection(items,'ghost',1),'room')
})
test('El menú deja margen para el paisaje y conserva botones cómodos en móvil',()=>{
  const desktop=menuLayout(1280,720)
  assert.ok(desktop.items[0].w<=desktop.width*.3)
  assert.ok(desktop.crestY-12>=desktop.height*.14)
  const last=desktop.items.at(-1)
  assert.ok(last.top+last.h<=desktop.height*.86)
  for(const [vw,vh] of [[844,390],[390,844]]){
    const {width,height,items}=menuLayout(vw,vh)
    assert.ok(items[0].w<width*(vw>vh ? .35 : .65))
    assert.ok(items[0].h*vh/height>=32)
  }
})
test('Los botones del menú caben en horizontal y vertical sin solaparse',()=>{
  for(const [vw,vh] of [[1280,720],[844,390],[390,844],[800,900],[320,960]]){
    for(const exit of [false,true]){
      const {items,width,height,crestY}=menuLayout(vw,vh,exit)
      const titleBottom=crestY+106
      assert.ok(items[0].top-titleBottom>=24)
      let bottom=titleBottom
      for(const {x,top,w,h} of items){
        assert.ok(x>0&&x+w<width)
        assert.equal(2*x+w,width)
        assert.ok(top>bottom&&top+h<height)
        bottom=top+h
      }
    }
  }
})

const max=Math.round(CHARGE/DT)
function tick(p,n,dir=0,hold=false,track){
  for(let i=0;i<n;i++){
    if(track)recordInput(track,p,dir,hold)
    step(p,dir,hold)
  }
}
function jumpDirection(origin,target,wall){
  return wall?.dir??Math.sign(target.x+target.w/2-origin.x)
}
function attempt(origin,target,charge){
  const trial={...origin}
  const wall=walls.find(w=>w.base===origin.on.id)
  const dir=jumpDirection(origin,target,wall)
  let bounced=false
  const expected=wall?.pair?['ricochet','double']:wall?['ricochet']:[]
  let hits=0
  const check=id=>{
    if(id===expected[hits])hits++
    else if(['bump','ricochet','double','ceiling','bird','break','respawn'].includes(id))bounced=true
  }
  for(let n=0;n<charge;n++)step(trial,dir,true,check)
  if(trial.on)step(trial,dir,false,check)
  if(trial.jumps!==origin.jumps+1)return
  while(!trial.on&&!bounced){
    step(trial,0,false,check)
    if(trial.vy>0&&trial.y>target.y)return
  }
  if(!bounced&&hits===expected.length&&trial.on===target)return trial
}
function reach(p,target){
  const dir=Math.sign(target.x+target.w/2-p.x)
  const lowPass=birds.some(b=>Math.abs(START-target.y+HEIGHT/2-b.height)<HEIGHT/2+8)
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
          // Wait on the previous ledge if a falcon would interrupt the next charge.
          if(lowPass){
            const rest={...trial}
            tick(rest,max)
            if(rest.on!==target)continue
          }
          const error=Math.abs(trial.x-leftAt(target,trial.elapsed)-target.w/2)
          if(error<target.w/2-4&&error+ticks*.045<score){
            best={trial,wait,walk,ticks,charge}
            score=error+ticks*.045
            if(score<2)return best
          }
        }
        tick(origin,3,walk)
      }
    }
    if(best)return best
    if(!target.travel&&!p.on.travel&&!birds.some(b=>Math.abs(START-p.y-b.height)<120))return
  }
}

test('Se puede subir todo el recorrido y la sombra reproduce incluso los cuatro dobles rebotes',()=>{
  assert.equal(platforms.length,142)
  assert.equal(meters(summit.y),1676)
  const route=platforms.slice(1).filter(s=>s.type!=='pier')
  for(const delay of [0,.65,1.95,3.9]){
    const p=newRun(),track=newTrack()
    const run=(n,dir,hold)=>tick(p,n,dir,hold,track)
    run(Math.round(delay/DT))
    let small=0
    for(const target of route){
      const next=reach(p,target)
      assert.ok(next,'Salto imposible de '+p.on.id+' a '+target.id+' con espera '+delay)
      const {trial,wait,walk,ticks,charge}=next
      run(wait)
      run(ticks,walk)
      const dir=jumpDirection(p,target,walls.find(w=>w.base===p.on.id))
      run(charge,dir,true)
      if(p.on)run(1,dir,false)
      run(Math.round(trial.elapsed/DT)-track.ticks)
      assert.equal(p.on,target)
      if(p.power<.55)small++
    }
    assert.ok(small>=10)
    assert.ok(p.won&&!p.assisted)
    assert.equal(p.peak,meters(summit.y))
    assert.equal(p.jumps,route.length)
    if(delay===0)assert.deepEqual(track,demoTrack)
    const ghost=newGhost(JSON.parse(JSON.stringify(track)))
    for(let i=0;i<track.ticks;i++)advanceGhost(ghost)
    assert.deepEqual(ghost.p,p)
  }
})
test('La consola ofrece una sombra de prueba que llega a la corona sin ayudas',()=>{
  assert.deepEqual(command('fantasma'),{ghostDemo:true})
  assert.deepEqual(command(' /GHOST '),{ghostDemo:true})
  assert.match(command('ayuda').message,/fantasma/)
  const ghost=newGhost(demoTrack)
  for(let i=0;i<demoTrack.ticks;i++)advanceGhost(ghost)
  assert.equal(ghost.tick,demoTrack.ticks)
  assert.equal(ghost.p.on,summit)
  assert.ok(ghost.p.won&&!ghost.p.assisted)
})
test('La sombra reproduce la cancelación de una carga y la reaparición de su propia partida',()=>{
  const p=newRun(),track=newTrack()
  tick(p,39,1,true,track)
  Object.assign(p,{locked:false,charge:0,charging:false,aimTime:0})
  tick(p,24,1,true,track)
  for(let i=0;i<440;i++){
    recordInput(track,p,0,false)
    step(p,0,false,id=>{
      if(id==='respawn')track.falls.push(p.rescue)
    },0,'horse')
  }
  assert.deepEqual(track.falls,['horse'])
  assert.equal(p.respawning,0)
  const ghost=newGhost(track)
  for(let i=0;i<track.ticks;i++)advanceGhost(ghost)
  assert.deepEqual(ghost.p,p)
  assert.notEqual(ghost.p.cracks,p.cracks)
})
test('Solo las victorias sin ayudas mejoran la sombra y se conserva la más rápida al recargar',t=>{
  const store=new Map()
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
  const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
  Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true})
  t.after(()=>{
    if(old)Object.defineProperty(globalThis,'localStorage',old)
    else delete globalThis.localStorage
  })
  const save=(ticks,props={})=>finishRun({won:true,elapsed:ticks*DT,...props},
    {ticks,changes:[0,1],falls:[]},loadBest())
  assert.equal(save(20000,{won:false}),null)
  assert.equal(save(20000,{assisted:true}),null)
  const first=save(20000)
  assert.deepEqual(loadBest(),first)
  assert.deepEqual(save(21500),first)
  assert.deepEqual(save(17000,{assisted:true}),first)
  assert.equal(save(19000).ticks,19000)
  assert.equal(loadBest().ticks,19000)
  assert.equal(clockText(19000*DT),'2:38.33')
  for(const key of store.keys())store.set(key,'{"ticks":5,"changes":[0,1,7,9],"falls":[]}')
  assert.equal(loadBest(),null)
  storage.setItem=()=>{throw Error('Storage disabled')}
  assert.ok(save(21000).sessionOnly)
})
test('La coronación se dispara una sola vez y conserva las cifras del aterrizaje',()=>{
  for(const x of [summit.x-2,summit.x+summit.w/2,summit.x+summit.w+2]){
    const p={...newRun(),x,y:summit.y-1,on:null,vy:210,jumps:154,elapsed:587}
    const events=[]
    const emit=id=>events.push(id)
    step(p,0,false,emit)
    assert.ok(p.won&&p.on===summit)
    const result={...p}
    for(let i=0;i<12/DT;i++)step(p,1,true,emit)
    assert.deepEqual(events,['victory'])
    assert.deepEqual(p,result)
  }
})
test('Los dos pasos bajos admiten saltos cortos y frenan el salto completo',()=>{
  for(const [id,x,dir,charge] of [[13,251,1,25],[44,425,-1,31]]){
    const on=platforms[id],target=platforms[id+1]
    const origin={...newRun(),on,x,y:on.y}
    for(const n of [charge-2,charge,charge+2]){
      assert.equal(attempt(origin,target,n)?.on,target)
    }
    const p={...origin},events=[]
    for(let i=0;i<180&&p.y<=on.y+10;i++){
      step(p,dir,i<max,id=>events.push(id))
      if(p.jumps&&p.on)break
    }
    assert.ok(events.includes('ceiling'))
    assert.notEqual(p.on,target)
  }
})
test('Cuatro ruinas encadenan dos rebotes en un salto, en sentidos opuestos',()=>{
  const paired=walls.filter(w=>w.pair)
  assert.deepEqual(paired.map(w=>w.dir),[-1,1,1,1])
  assert.equal(terrain.filter(s=>s.type==='pier').length,4)
  for(const s of paired){
    const on=platforms[s.base]
    for(const distance of [6,12,20,32,40]){
      const p={...newRun(),on,x:s.face-distance*s.dir,y:on.y}
      const events=[]
      for(let i=0;i<275;i++){
        step(p,i<max?s.dir:0,i<max,id=>events.push(id))
        if(p.on&&p.jumps)break
      }
      assert.deepEqual(events,['jump','ricochet','double','higher'])
      assert.equal(p.on,s)
      assert.ok(p.x>=s.x+4&&p.x<=s.x+s.w-4)
      assert.equal(p.strike,0)
    }
  }
})
test('El pilar opuesto solo da el segundo impulso tras activar su pareja',()=>{
  for(const s of terrain.filter(s=>s.type==='pier')){
    const p={...newRun(),on:null,x:s.face-s.dir*(RADIUS+1),y:s.y+35,vx:s.dir*180,vy:-80,power:1}
    const events=[]
    step(p,0,false,id=>events.push(id))
    assert.deepEqual(events,['ricochet'])
    assert.ok(p.vx*s.dir<0&&p.vy>=-80)
    assert.equal(p.strike,0)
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
test('Caer al vacío devuelve al caballero al inicio sin interrumpir la partida',()=>{
  const p={...newRun(),jumps:7,peak:68,assisted:true}
  const events=[]
  for(let i=0;i<300&&!events.includes('respawn');i++)step(p,1,false,id=>events.push(id))
  assert.deepEqual(events,['respawn'])
  assert.equal(p.respawning,RESPAWN_TIME)
  assert.equal(p.x,newRun().x)
  assert.equal(p.y,START)
  assert.equal(p.on,platforms[0])
  assert.equal(p.vx,0)
  assert.equal(p.vy,0)
  assert.ok(p.assisted&&p.elapsed>0&&p.jumps===7&&p.peak===68)
  tick(p,Math.ceil(RESPAWN_TIME/DT))
  assert.equal(p.respawning,0)
  tick(p,max,1,true)
  while(!p.on)step(p,0,false)
  assert.equal(p.on,platforms[1])
})
test('Cada caída sortea una sola reaparición entre cuatro y permite repetirla',t=>{
  const p={...newRun(),jumps:11,peak:127}
  const cases=[
    [0,'swallow','wing',5],[.25,'burrow','dig',3],[.499,'burrow','dig',3],
    [.5,'climb','grip',9],[.749,'climb','grip',9],[.75,'horse','hoof',21],
    [.999,'horse','hoof',21],[.249,'swallow','wing',5]
  ]
  const draw=t.mock.method(Math,'random',()=>cases[p.deaths][0])
  for(const [index,[,rescue,cue,count]] of cases.entries()){
    const x=180+index*60
    const events=[],old=p.elapsed
    Object.assign(p,{x,y:H+40,on:null,vy:350})
    const update=()=>step(p,-1,true,id=>events.push(id))
    update()
    assert.equal(p.deaths,index+1)
    assert.equal(p.rescue,rescue)
    assert.equal(p.fallX,x)
    assert.equal(p.respawning,RESPAWN_TIME)
    for(let i=0;i<Math.round(RESPAWN_TIME/DT);i++)update()
    assert.equal(p.respawning,0)
    assert.equal(p.x,newRun().x)
    assert.equal(p.on,platforms[0])
    assert.equal(p.jumps,11)
    assert.equal(p.peak,127)
    assert.ok(p.elapsed>old+RESPAWN_TIME)
    assert.equal(draw.mock.callCount(),index+1)
    assert.deepEqual(events.filter(id=>id!==cue),['respawn','returnLand'])
    assert.equal(events.filter(id=>id===cue).length,count)
    tick(p,max,0,true)
    assert.ok(!p.charging&&p.locked&&p.jumps===11)
    tick(p,1)
  }
  assert.equal(newRun().deaths,0)
})
test('El caballo entra por la izquierda, gira sin jinete y sale antes de recuperar el control',()=>{
  const spawn=newRun().x
  assert.ok(spawn+gallop(0).x<0)
  assert.equal(gallop(dismount).turn,0)
  assert.ok(spawn+gallop(dismount).x>0&&gallop(dismount).x<0)
  assert.equal(gallop(RETURN_LAND).turn,1)
  assert.ok(spawn+gallop(RESPAWN_TIME).x+45<0)
  for(let age=DT;age<RESPAWN_TIME;age+=DT){
    const {x,speed,turn}=gallop(age)
    const dx=x-gallop(age-DT).x
    assert.ok(Math.abs(dx)<=216*DT+1e-8)
    if(turn>0&&turn<1)assert.equal(speed,0)
    if(age<dismount)assert.ok(dx>0)
    if(age>RETURN_LAND)assert.ok(dx<0)
  }
})
test('Un salto de vuelta a la plataforma anterior no derriba al caballero',()=>{
  for(const n of [20,40,60,max]){
    const on=platforms[1]
    const p={...newRun(),on,x:224,y:on.y}
    const events=[]
    tick(p,n,-1,true)
    for(let i=0;i<200;i++){
      step(p,-1,false,id=>events.push(id))
      if(p.on)break
    }
    assert.equal(p.on,platforms[0])
    assert.ok(!p.down&&!events.includes('crash'))
  }
})
test('Se incorpora sin pulsar ninguna tecla tras una caída fuerte',()=>{
  const p={...newRun(),on:null,y:START-120,fromY:START-120,vy:130,power:1}
  tick(p,48)
  assert.ok(p.down)
  tick(p,150)
  assert.ok(!p.down&&!p.hard)
})
test('La consola solo admite destinos válidos y marca los viajes como asistidos',()=>{
  assert.ok(command('bandera 0').message)
  assert.ok(command('bandera '+(flags.length+1)).message)
  assert.ok(command('volar').fly)
  assert.ok(command('bloquear').lock)
  assert.ok(command('cls').clear)
  assert.ok(command('logout').lock)
  assert.match(command('ayuda').message,/bandera <n>/)
  assert.ok(command('no-existe').unknown)
  const p={...newRun(),flying:true,down:true}
  for(const [i,s] of flags.entries()){
    const {destination}=command('bandera '+(i+1))
    assert.equal(destination,s)
    assert.ok(teleport(p,destination))
    assert.ok(p.assisted&&!p.down&&!p.flying&&!p.won)
    assert.equal(p.on,s)
    assert.ok(!terrain.some(o=>overlaps(p,o)))
  }
  assert.ok(teleport(p,command('final').destination))
  assert.ok(p.won&&p.on===summit&&p.assisted)
})
test('Mantener salto al reaparecer no produce un salto involuntario',()=>{
  const p={...newRun(),on:null,y:H+40,vy:270}
  tick(p,max+10,0,true)
  assert.equal(p.on,platforms[0])
  assert.equal(p.jumps,0)
  assert.ok(!p.charging&&!p.down)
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
test('Los muros centrales y los dos laterales permiten rebotar hasta el saliente',()=>{
  assert.equal(walls.filter(w=>w.x>120&&w.x+w.w<520).length,4)
  assert.equal(walls.length,7)
  for(const w of walls){
    assert.ok(w.base>5)
    const on=platforms[w.base]
    const p={...newRun(),on,x:w.face-w.dir*32,y:on.y}
    const events=[]
    tick(p,max,w.dir,true)
    while(!p.on)step(p,0,false,id=>events.push(id))
    assert.ok(events.includes('ricochet'))
    assert.equal(p.on?.id,w.pair?w.id:on.id+1)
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
    while(!p.on)step(p,0,false,id=>events.push(id))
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
  while(!p.on)step(p,0,false)
  assert.equal(p.on,platforms[1])
  assert.equal(p.down,false)
})
test('El vuelo permite flotar y retomar el ascenso sin quedar dentro de la piedra',()=>{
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

test('Cada plataforma alada permite llegar al siguiente apoyo desde el centro a plena carga',()=>{
  const springs=platforms.filter(s=>s.type==='spring')
  assert.equal(springs.length,8)
  for(const on of springs){
    const target=platforms[on.id+1]
    const p={...newRun(),on,x:on.x+on.w/2,y:on.y}
    assert.ok(on.y-target.y>120)
    assert.equal(attempt(p,target,max)?.on,target)
    assert.equal(attempt(p,target,Math.floor(max/2)),undefined)
  }
})

test('Los secretos suenan una vez y el reposo se interrumpe al cargar',()=>{
  const p=newRun(),events=[]
  const wait=n=>{for(let i=0;i<n;i++)discover(p,DT,id=>events.push(id))}
  wait(1)
  assert.deepEqual(events,[])
  p.x=20
  wait(10)
  assert.ok(p.cat)
  p.on=platforms.find(s=>s.type==='spring')
  wait(240)
  p.charging=true
  wait(1)
  p.charging=false
  wait(240)
  assert.ok(!p.moth)
  wait(180)
  assert.ok(p.moth)
  assert.deepEqual(events,['secret','secret'])
  assert.ok(!newRun().moth&&!newRun().cat)
})

test('La golondrina levanta el vuelo y el caballero camina hasta el primer salto',async()=>{
  const {newPrologue,progress,riseTime,standTime,flightTime,stairs}=await import('./prologue.js')
  const state=newPrologue()
  const seated=state.p.x
  const events=[]
  const emit=id=>events.push(id)
  for(let i=0;i<Math.ceil(riseTime/DT);i++){
    const before=state.p.x
    progress(state,0,false,emit)
    assert.equal(state.p.on,stairs[0])
    assert.equal(state.p.y,stairs[0].y)
    if(state.phase==='rise'&&state.age<flightTime)assert.equal(events.length,0)
    if(state.phase==='rise'&&state.age<standTime)assert.equal(state.p.x,seated)
    else assert.ok(state.p.x>=before)
  }
  assert.deepEqual(events,['swallow'])
  assert.equal(state.phase,'climb')
  assert.equal(state.p.jumps,0)
  assert.ok(state.p.x>seated)
  for(let i=0;i<2/DT;i++)progress(state,-1,false,emit)
  assert.equal(state.p.x,stairs[0].x+RADIUS)
})

test('El anciano vocaliza una vez por frase y calla al cambiar de página',async()=>{
  const {newPrologue,progress,advance,lines}=await import('./prologue.js')
  const state=newPrologue()
  state.phase='talk'
  const voice=[]
  function run(seconds){
    for(let i=0;i<seconds/DT;i++){
      const before=voice.length
      progress(state,0,false,(id,pitch,length)=>{
        assert.equal(id,'blub')
        assert.ok(pitch>0&&length>0)
        voice.push(pitch)
      })
      if(voice.length>before)assert.ok(state.mouth)
    }
  }
  for(let page=0;page<lines.length;page++){
    voice.length=0
    run(.1)
    assert.equal(voice.length,1)
    if(page!==1){
      run(2)
      const spoken=voice.length
      assert.ok(spoken>1)
      assert.equal(state.mouth,0)
      run(1)
      assert.equal(voice.length,spoken)
    }
    advance(state)
    assert.equal(state.age,0)
    assert.equal(state.mouth,0)
  }
  assert.equal(state.phase,'sit')
})

test('Cuatro saltos en el Paso del Alba, conversación y salida sin afectar al récord',async()=>{
  const {newPrologue,progress,advance,stairs,lines,guide,meetingX,vistaX,riseTime}=await import('./prologue.js')
  for(const walk of [0,30,200]){
    const state=newPrologue()
    function run(n,dir=0,hold=false){
      for(let i=0;i<n;i++)progress(state,dir,hold,()=>{})
    }
    const seated=state.p.x
    run(Math.ceil(riseTime/DT))
    assert.equal(state.phase,'climb')
    assert.ok(state.p.x>seated)
    assert.equal(state.p.on,stairs[0])
    assert.equal(state.p.jumps,0)
    run(10,1,true)
    run(130)
    assert.equal(state.index,0)
    for(let i=1;i<=4;i++){
      run(walk,1)
      const path=guide(state)
      assert.ok(path.success)
      run(max,i===3?-1:1,true)
      run(110)
      assert.equal(state.index,i)
      assert.equal(state.p.on,stairs[i])
    }
    assert.equal(state.phase,'meet')
    assert.equal(state.standing,0)
    const bank=state.p.x
    const jumps=state.p.jumps
    run(240)
    assert.ok(state.p.x>bank)
    assert.equal(state.standing,0)
    for(let n=0;n<360&&state.p.x<meetingX-60;n++)run(1)
    assert.equal(state.phase,'meet')
    assert.ok(state.standing>0&&state.standing<1)
    run(180)
    assert.equal(state.phase,'talk')
    assert.equal(state.p.x,meetingX)
    assert.equal(state.p.walk,0)
    assert.equal(state.standing,1)
    assert.equal(state.p.peak,0)
    for(let page=0;page<lines.length;page++){
      assert.equal(state.page,page)
      assert.equal(state.phase,'talk')
      if(page+1<lines.length)advance(state)
    }
    advance(state)
    const elder=state.p.x
    assert.equal(state.phase,'sit')
    run(60,1)
    assert.ok(state.standing>0&&state.standing<1)
    assert.equal(state.p.x,elder)
    run(120)
    assert.equal(state.phase,'leave')
    assert.equal(state.standing,0)
    const walked=state.p.x
    assert.ok(walked>elder)
    run(120,walk?-1:0,walk>0)
    assert.ok(state.p.x>walked)
    assert.equal(state.p.face,1)
    run(160)
    assert.equal(state.phase,'vista')
    assert.equal(state.p.x,vistaX)
    assert.equal(state.p.walk,0)
    assert.equal(state.p.jumps,jumps)
    assert.equal(state.p.elapsed,0)
  }
})

test('Un salto corto en cada hueco devuelve al punto de partida y conserva el progreso',async()=>{
  const {newPrologue,progress,stairs,riseTime}=await import('./prologue.js')
  const state=newPrologue()
  function run(ticks,dir=0,hold=false){
    for(let i=0;i<ticks;i++)progress(state,dir,hold,()=>{})
  }
  run(Math.ceil(riseTime/DT))
  for(let i=0;i<4;i++){
    run(200,1)
    const x=state.p.x
    run(8,1,true)
    run(125)
    assert.equal(state.p.on,stairs[i])
    assert.equal(state.p.x,x)
    assert.equal(state.index,i)
    run(max,i===2?-1:1,true)
    run(110)
    assert.equal(state.index,i+1)
  }
})

test('La campana exige un rebote y caer al vacío permite repetir solo el último salto',async()=>{
  const {newPrologue,progress,stairs,riseTime}=await import('./prologue.js')
  const state=newPrologue(),events=[]
  function run(n,dir=0,hold=false){
    for(let i=0;i<n;i++)progress(state,dir,hold,id=>events.push(id))
  }
  function jump(dir,ticks=max){
    run(ticks,dir,true)
    run(130)
  }
  run(Math.ceil(riseTime/DT))
  jump(1)
  jump(1)
  const before=state.p.x
  jump(1)
  assert.equal(state.p.on,stairs[2])
  assert.equal(state.p.x,before)
  assert.ok(events.includes('respawn'))
  assert.equal(state.open,0)
  assert.ok(!events.includes('ricochet'))
  jump(-1)
  assert.equal(state.p.on,stairs[3])
  assert.equal(state.open,1)
  assert.equal(state.tower,1)
  assert.equal(events.filter(id=>id==='bell').length,1)
  assert.equal(events.filter(id=>id==='ricochet').length,1)
  jump(1)
  assert.equal(state.index,4)
})
