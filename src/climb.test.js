import test from 'node:test'
import assert from 'node:assert/strict'
import {flags,teleport,RESPAWN_TIME,RETURN_LAND} from './climb.js'
import {gallop,dismount} from './gallop.js'
import {lookout,menuLayout,settingsLayout,moveSelection} from './menu.js'
import {clampLevel,createChannels,readLevels} from './volume.js'
import {footfall,surroundings} from './acoustics.js'
import {surface} from './surfaces.js'
import {encounters,nearby,openEncounter} from './encounters.js'
import {speak,nextPage,pageComplete} from './dialogue.js'
import {musicFor,sequencer} from './music.js'
import {placeAt,updatePlace,zones} from './places.js'
import {zoneScores} from './zoneScores.js'
import {menuScore,descent,ascent,crypt,farewell,dawn,coronationBeat,titleDelay,coronationScore} from './score.js'
import {ceremony} from './ceremony.js'
import {command} from './admin.js'
import {hands,mesh} from './clockwork.js'
import {wings,roomAt,roofAt,roofY} from './architecture.js'
import {interiors,fadeTicks,completedAt} from './interiors.js'
import {localPreview} from './localPreview.js'
import {newTrack,newGhost,recordInput,advanceGhost} from './ghost.js'
import {newRun,discover,step,platforms,summit,meters,DT,CHARGE,leftAt,missing,BREAK_TIME,RESTORE_TIME,W,H,HEIGHT,RADIUS,terrain,walls,birds,birdAt,START,overlaps,toggleFlight,standUp,RISE_TIME,FALL_TIME} from './climb.js'

test('Solo cinco zonas y cinco temas desde la primera plataforma hasta la cima',()=>{
  const game={mode:'play',p:newRun()}
  const names=[],scores=new Set(),starts=[]
  game.story={phase:'climb'}
  updatePlace(game,0)
  assert.ok(!game.place)
  game.story=null
  updatePlace(game,1)
  assert.ok(!game.place)
  assert.equal(musicFor(game),ascent)
  for(const on of platforms.slice(1)){
    game.p.on=null
    const before=musicFor(game)
    updatePlace(game,10*on.id-1)
    assert.equal(musicFor(game),before)
    game.p.on=on
    updatePlace(game,10*on.id)
    const {place}=game
    const score=musicFor(game)
    assert.equal(place,placeAt(game.p))
    assert.equal(musicFor({...game,mode:'pause',settings:true}),score)
    if(score!==before){
      assert.equal(game.placeSince,10*on.id)
      assert.ok(score.duration>=90)
      names.push(place.name)
      scores.add(JSON.stringify(score.events))
      starts.push(meters(on.y))
    }else assert.notEqual(game.placeSince,10*on.id)
  }
  assert.deepEqual(starts,[7,357,681,1013,1306])
  assert.equal(new Set(names).size,5)
  assert.equal(scores.size,5)
  assert.equal(Object.keys(zoneScores).length,5)
  game.p.won=true
  game.mode='celebrate'
  updatePlace(game,2000)
  assert.equal(game.place.name,names.at(-1))
  assert.equal(musicFor(game),coronationScore)
})

test('El pozo, la puerta y el espejo conservan la música y el rótulo de la zona exterior',()=>{
  for(const room of interiors){
    const game={mode:'play',p:{...newRun(),on:platforms[room.entry]}}
    updatePlace(game,1)
    const score=musicFor(game)
    game.p.inside=room.id
    for(const on of [null,...room.steps,platforms[room.exit]]){
      if(on===platforms[room.exit])game.p.inside=0
      game.p.on=on
      updatePlace(game,20)
      assert.equal(musicFor(game),score)
      assert.equal(game.placeSince,1)
      assert.equal(placeAt(game.p),game.place)
    }
  }
})

test('Una caída corta mantiene el tema y al volver a subir no se repite el nombre',()=>{
  const game={mode:'play',p:newRun()}
  function land(id,t){
    game.p.on=platforms[id]
    updatePlace(game,t)
    return musicFor(game)
  }
  assert.equal(land(1,1),zoneScores.bastion)
  assert.equal(land(0,6),zoneScores.bastion)
  for(const [i,{first}] of zones.entries()){
    if(!i)continue
    const next=land(first,10)
    assert.equal(land(first-2,20),next)
    assert.equal(land(first,30),next)
    assert.equal(game.placeSince,10)
    assert.notEqual(land(first-4,40),next)
    assert.equal(land(first,60),next)
    assert.equal(game.placeSince,null)
  }
})

test('Los cinco accesos locales empiezan en cada límite sin alterar la ruta de salas',()=>{
  for(const [i,zone] of zones.entries()){
    const name='zona'+(i+1)
    const {player,next,previous}=localPreview('?'+name)
    assert.ok(player.assisted&&!terrain.some(s=>overlaps(player,s)))
    assert.equal(player.on,platforms[zone.first])
    assert.equal(placeAt(player),zone)
    assert.equal(localPreview('?'+next).previous,name)
    assert.equal(localPreview('?'+previous).next,name)
  }
  assert.equal(localPreview('?zona5').next,'zona1')
  assert.equal(localPreview('?zona6'),undefined)
})

test('La despedida sigue al anciano y la partitura de la cima continúa en los resultados',()=>{
  for(const phase of ['rise','climb','talk'])assert.equal(musicFor({mode:'play',story:{phase}}),crypt)
  for(const phase of ['sit','leave'])assert.equal(musicFor({mode:'play',story:{phase}}),farewell)
  assert.equal(musicFor({mode:'home'}),menuScore)
  assert.equal(musicFor({mode:'exit'}),null)
  for(const mode of ['celebrate','win'])assert.equal(musicFor({mode}),coronationScore)
  for(const {events,duration} of [menuScore,crypt,farewell,dawn,ascent,coronationScore,...Object.values(zoneScores)]){
    let previous=0
    for(const {at,key,length,level} of events){
      assert.ok(at>=previous&&at<(duration??Infinity))
      assert.ok(Number.isInteger(key)&&key>0&&key<128)
      assert.ok(length>0&&level>0)
      previous=at
    }
  }
})
test('El menú toca la melodía principal más despacio y vuelve al primer compás',()=>{
  const solo=menuScore.events.filter(n=>n.voice==='harp'&&n.key>=67).slice(0,4)
  const theme=ascent.events.filter(n=>n.voice==='flute').slice(0,4)
  assert.deepEqual(solo.map(n=>n.key),theme.map(n=>n.key))
  assert.ok(solo.at(-1).at>theme.at(-1).at)
  const heard=[]
  const play=sequencer(note=>heard.push(note))
  for(let t=0;t<menuScore.duration+.1;t+=DT)play(menuScore,t)
  assert.deepEqual(heard.slice(0,menuScore.events.length),menuScore.events)
  assert.equal(heard[menuScore.events.length],menuScore.events[0])
})
test('Comenzar enlaza el menú con la celda una sola vez, incluso al despertar de inmediato',()=>{
  for(const start of [0,.15,9.37,menuScore.duration+2]){
    const heard=[]
    const play=sequencer(note=>heard.push(note))
    for(let t=0;t<start;t+=DT)play(menuScore,t)
    heard.length=0
    for(let age=0;age<7;age+=DT){
      const mode=age<.5?'cell':'play'
      play(musicFor({mode,story:{phase:age<2?'rise':'climb'}}),start+age)
    }
    assert.deepEqual(heard.filter(n=>descent.includes(n)),descent)
    assert.equal(heard.filter(n=>n===crypt.events[0]).length,1)
    assert.ok(!heard.some(n=>menuScore.events.includes(n)))
  }
})
test('La coronación recupera la melodía del título y sigue el aterrizaje desde cualquier compás',()=>{
  const {crown,unlock,freedom,results}=ceremony
  const melody=(score,at)=>score.events.filter(n=>n.voice==='flute'&&n.at>=at).slice(0,4).map(n=>n.key)
  assert.deepEqual(melody(coronationScore,crown),melody(ascent,0))
  for(const arrival of [1.71,31.9,68.54,ascent.duration+3.1]){
    const heard=[]
    let time=0
    const play=sequencer((note,delay)=>heard.push({note,at:time+delay-arrival}))
    for(;time<arrival;time+=DT)play(ascent,time)
    heard.length=0
    for(let i=1;i<=30/DT;i++){
      const age=i*DT
      time=arrival+age
      play(musicFor({mode:age<results?'celebrate':'win'}),time,age)
    }
    assert.deepEqual(heard.map(n=>n.note),coronationScore.events)
    const struck=(voice,at)=>heard.some(n=>n.note.voice===voice&&Math.abs(n.at-at)<.001)
    assert.ok(struck('glass',crown)&&struck('harp',unlock)&&struck('flute',freedom))
    assert.ok(heard.at(-1).at>results)
  }
})
test('Al reactivar el sonido a mitad del final no se repite la coronación',()=>{
  const heard=[]
  const play=sequencer(note=>heard.push(note))
  const resume=5.2
  for(let age=resume;age<22;age+=DT)play(coronationScore,45+age,age)
  assert.deepEqual(heard,coronationScore.events.filter(n=>n.at>=resume))
  heard.length=0
  play(coronationScore,70,0)
  assert.equal(heard[0],coronationScore.events[0])
})
test('La corona cae con la campana y el tema continúa al pulsar Jugar sin repetir la entrada',()=>{
  const notes=[]
  let time=0
  const conduct=sequencer((note,delay)=>notes.push({note,at:time+delay}))
  const start=17
  for(let frame=0;frame*DT<coronationBeat+ascent.duration+.1;frame++){
    const age=frame*DT
    time=start+age
    const mode=age<titleDelay?'vista':age<6?'title':age<10?'intro':'play'
    conduct(musicFor({mode}),time,age<6?age:null)
  }
  const bell=dawn.events.find(n=>n.voice==='glass'&&n.at===coronationBeat)
  const ms=t=>Math.round(t*1000)
  const times=note=>notes.filter(n=>n.note===note).map(n=>ms(n.at))
  const impact=start+coronationBeat
  assert.ok(bell&&titleDelay>coronationBeat)
  assert.deepEqual(times(bell),[ms(impact)])
  assert.deepEqual(times(ascent.events[0]),[ms(impact),ms(impact+ascent.duration)])
  assert.equal(notes.filter(n=>n.at<impact+ascent.duration-.001).length,dawn.events.length+ascent.events.length)
})
test('El menú incluye ajustes y el teclado salta los modos bloqueados',()=>{
  const {items}=menuLayout(1280,720)
  assert.deepEqual(items.map(item=>item.text),[
    'Comenzar partida','Modo fantasma','Crear sala','Clasificaciones','Ajustes','Salir del juego'
  ])
  assert.deepEqual(items.filter(item=>item.locked).map(item=>item.id),['ghost','ranking'])
  for(const [from,to] of [['start','room'],['room','settings'],['settings','exit'],['exit','start']]){
    assert.equal(moveSelection(items,from,1),to)
    assert.equal(moveSelection(items,to,-1),from)
  }
  const withGhost=menuLayout(1280,720,false,true).items
  assert.equal(moveSelection(withGhost,'start',1),'ghost')
  assert.equal(moveSelection(withGhost,'ghost',1),'room')
  assert.equal(moveSelection(menuLayout(1280,720,true).items,'menu',1),'menu')
})
test('Los tres volúmenes conservan el cero y usan salidas distintas antes del silencio general',()=>{
  assert.deepEqual(readLevels(()=>null),{music:100,effects:100,ambient:100})
  const saved={music:'0',effects:'43',ambient:'200'}
  const levels=readLevels(id=>saved[id])
  assert.deepEqual(levels,{music:0,effects:43,ambient:100})
  assert.equal(clampLevel(-2),0)
  const ctx={createGain:()=>({gain:{},connect(node){this.output=node}})}
  const master={}
  const buses=createChannels(ctx,master,levels)
  assert.equal(new Set(Object.values(buses)).size,3)
  for(const bus of Object.values(buses))assert.equal(bus.output,master)
  assert.deepEqual(Object.values(buses).map(bus=>bus.gain.value),[0,.43,1])
  assert.equal(musicFor({mode:'pause',settings:true}),ascent)
  assert.equal(musicFor({mode:'pause',settings:true,story:{phase:'talk'}}),crypt)
})
test('Las barras de ajustes y Volver caben en la pausa y en el menú vertical y horizontal',()=>{
  for(const [width,height,touch] of [[640,360,false],[640,360,true],[400,500,true],[400,900,true]]){
    const {x,y,w,h,items}=settingsLayout(width,height,touch)
    assert.ok(x>0&&y>20&&x+w<width&&y+h<height)
    assert.deepEqual(items.map(item=>item.id),['music','effects','ambient','back'])
    let bottom=y
    for(const item of items){
      assert.ok(item.top>bottom&&item.x>x&&item.x+item.w<x+w)
      bottom=item.top+item.h
    }
    assert.ok(bottom<y+h)
  }
})
test('Los botones del menú caben en horizontal y vertical sin solaparse',()=>{
  for(const [vw,vh] of [[1280,720],[844,390],[390,844],[800,900],[320,960]]){
    for(const exit of [false,true]){
      const {items,width,height,crestY}=menuLayout(vw,vh,exit)
      let bottom=crestY+106
      for(const {x,top,w,h} of items){
        assert.ok(x>0&&x+w<width)
        assert.equal(2*x+w,width)
        assert.ok(top-bottom>=8&&top+h+4<height)
        bottom=top+h
      }
    }
  }
})

test('El caballero descansa entre gestos y saluda a la golondrina cuando se posa',()=>{
  let rest=0
  for(let i=0;i<30*60;i++){
    const {scan,shield,visit,lean,nod,gaze,breeze}=lookout(i/60)
    const poses=[scan,shield,lean,gaze]
    assert.ok([...poses,nod,breeze].every(n=>n>=0&&n<=1))
    assert.ok(poses.filter(Boolean).length<=1)
    if(!poses.some(Boolean))rest++
    if(nod)assert.ok(lean===1&&visit>1.6&&visit<5.1)
  }
  assert.ok(rest>15*60)
  assert.equal(lookout(14.2).lean,1)
  assert.ok(lookout(14.2).nod>.95)
  assert.deepEqual(lookout(30),lookout(0))
})

const max=Math.round(CHARGE/DT)
function tick(p,n,dir=0,hold=false){
  for(let i=0;i<n;i++)step(p,dir,hold)
}
function attempt(origin,target,charge){
  const trial={...origin}
  const wall=walls.find(w=>w.base===origin.on.id)
  const dir=wall?.dir??Math.sign(target.x+target.w/2-trial.x)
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
      // A full gallery can take several seconds to walk across.
      const walkLimit=Math.max(200,Math.ceil(origin.on.w/(94*DT))+30)
      for(let ticks=0;origin.on&&ticks<walkLimit;ticks+=3){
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
            best=trial
            score=error+ticks*.045
            if(score<2)return trial
          }
        }
        tick(origin,3,walk)
      }
    }
    if(best)return best
    if(!target.travel&&!p.on.travel&&!birds.some(b=>Math.abs(START-p.y-b.height)<120||Math.abs(START-target.y-b.height)<90))return
  }
}

function walkTo(p,x){
  for(let n=0;n<900&&Math.abs(p.x-x)>1&&!p.transition;n++)step(p,Math.sign(x-p.x),false)
}
function traverse(p,room){
  const {jumps,elapsed}=p
  assert.equal(p.on,platforms[room.entry])
  walkTo(p,room.x)
  if(room.kind!=='door'){
    for(let n=0;n<240&&!p.transition;n++)step(p,0,n<max)
  }
  assert.equal(p.transition,fadeTicks,room.kind)
  tick(p,fadeTicks*2)
  for(let i=0;i<150&&!p.on;i++)step(p,0,false)
  assert.equal(p.inside,room.id)
  assert.equal(p.on,room.floor)
  assert.ok(!p.down)
  for(const s of room.steps.slice(1)){
    const next=reach(p,s)
    assert.ok(next,room.kind+' salto a '+s.id)
    p=next
  }
  walkTo(p,room.end)
  if(!p.transition)step(p,0,false)
  tick(p,fadeTicks*2)
  assert.equal(p.inside,0)
  assert.equal(p.cleared,room.id)
  assert.equal(p.on,platforms[room.exit])
  assert.ok(!p.down&&!p.charging&&!p.locked)
  assert.ok(p.elapsed>elapsed&&p.jumps===jumps+room.steps.length-1+Number(room.kind==='well'))
  return p
}
test('La vista local recorre la torre y coloca al caballero ante cada entrada sin guardar récords',()=>{
  for(const query of ['','?desconocido','?constructor'])assert.equal(localPreview(query),undefined)
  let name='torre'
  const visited=new Set()
  do{
    assert.ok(!visited.has(name))
    visited.add(name)
    const {player,next,previous}=localPreview('?'+name)
    assert.equal(localPreview('?'+next).previous,name)
    assert.equal(localPreview('?'+previous).next,name)
    assert.ok(player.assisted&&!terrain.some(s=>overlaps(player,s)))
    assert.equal(player.y,player.on.y)
    assert.ok(player.x>=leftAt(player.on,0)&&player.x<=leftAt(player.on,0)+player.on.w)
    name=next
  }while(name!=='torre')
  for(const [i,name] of ['pozo','puerta','espejo'].entries()){
    const {player}=localPreview('?'+name)
    assert.equal(player.on,platforms[interiors[i].entry])
    assert.equal(player.cleared,i)
    assert.ok(visited.has(name))
  }
})
test('El pozo, la puerta y el espejo tienen acceso, recorrido y salida propios',()=>{
  for(const room of interiors){
    const on=platforms[room.entry]
    const p={...newRun(),on,x:on.x+on.w-10,y:on.y,cleared:room.id-1,protectedTime:10}
    const result=traverse(p,room)
    assert.ok(!terrain.some(s=>overlaps(result,s)))
  }
})
test('El fantasma repite cada entrada y el salto mantenido no se dispara al cambiar de sala',()=>{
  for(const room of interiors){
    const on=platforms[room.entry],x=room.x+(room.kind==='door'?57:0)
    const p={...newRun(),on,x,y:on.y,fromY:on.y,cleared:room.id-1,protectedTime:6}
    const track=newTrack(),ghost=newGhost(track)
    Object.assign(ghost.p,p)
    const walk=room.kind==='door'
    for(let i=0;i<420;i++){
      const dir=walk&&i<70?-1:0
      recordInput(track,p,dir,!walk)
      step(p,dir,!walk)
    }
    for(let i=0;i<track.ticks;i++)advanceGhost(ghost)
    assert.deepEqual(ghost.p,p)
    assert.equal(p.inside,room.id)
    assert.equal(p.on,room.floor)
    assert.equal(p.jumps,Number(room.kind==='well'))
    assert.ok(!p.charging&&!p.transition)
    step(p,0,false)
    tick(p,max,1,true)
    assert.equal(p.on,null)
  }
})
test('Cada puerta superior se ve desde su pasillo pero está fuera del alcance del salto máximo',()=>{
  for(const room of interiors){
    const on=platforms[room.entry],exit=platforms[room.exit]
    const p={...newRun(),on,x:on.x+on.w-30,y:on.y}
    tick(p,max,0,true)
    while(p.vy<0)step(p,0,false)
    const apex=p.y
    assert.ok(on.y-apex>75)
    assert.ok(terrain.filter(s=>s.y<on.y).every(s=>s.y<apex))
    assert.ok(exit.y>on.y-START+64)
    assert.ok(Math.abs(exit.x+exit.w/2-room.x)>50)
    assert.ok(!missing(p,exit)&&!exit.travel&&exit.type!=='ice')
  }
})
test('La losa del tesoro cede al esperar y el suelo deja reintentar sin salir de la sala',()=>{
  const room=interiors.find(r=>r.kind==='door'),on=room.steps.find(s=>s.type==='crack')
  const p={...newRun(),inside:room.id,cleared:room.id-1,x:on.x+25,y:on.y-1,vy:200,on:null}
  step(p,0,false)
  assert.equal(p.on,on)
  tick(p,Math.ceil(BREAK_TIME/DT)+2)
  assert.ok(!p.on&&missing(p,on))
  tick(p,Math.ceil(4/DT))
  assert.equal(p.on,room.floor)
  assert.equal(p.inside,room.id)
  assert.ok(!missing(p,on)&&!p.down)
})
test('Tras una caída la entrada ya superada vuelve a llevar a su puerta superior',()=>{
  for(const room of interiors){
    const on=platforms[room.entry]
    const p={...newRun(),cleared:room.id-1}
    Object.assign(p,{inside:room.id,x:room.end,y:room.top.y,on:room.top})
    tick(p,2*fadeTicks+1)
    assert.equal(p.on,platforms[room.exit])
    Object.assign(p,{on:null,y:H+40,vy:200})
    step(p,0,false)
    assert.equal(p.deaths,1)
    assert.equal(p.cleared,room.id)
    tick(p,Math.ceil(RESPAWN_TIME/DT))
    Object.assign(p,{x:room.x,y:on.y,on,cleared:interiors.length})
    for(let i=0;i<240&&!p.transition;i++)step(p,room.kind==='door'?-1:0,room.kind!=='door')
    assert.equal(p.passage,room.id)
    tick(p,2*fadeTicks)
    assert.equal(p.on,platforms[room.exit])
    assert.equal(p.inside,0)
    assert.equal(p.cleared,interiors.length)
  }
})
test('Se puede subir todo el recorrido incluyendo los cuatro dobles rebotes y los tres interiores',()=>{
  assert.equal(platforms.length,142)
  assert.equal(meters(summit.y),1676)
  const route=platforms.slice(1).filter(s=>s.type!=='pier'&&!interiors.some(r=>s.id>r.entry&&s.id<r.exit))
  for(const delay of [0,.65,1.95,3.9]){
    let p=newRun()
    tick(p,Math.round(delay/DT))
    let small=0
    for(const target of route){
      const room=interiors.find(r=>r.exit===target.id)
      const next=room?traverse(p,room):reach(p,target)
      assert.ok(next,'Salto imposible de '+p.on.id+' a '+target.id+' con espera '+delay)
      if(next.power<.55)small++
      p=next
    }
    assert.ok(small>=10)
    assert.ok(p.won&&!p.assisted)
    assert.equal(p.peak,meters(summit.y))
    const extra=interiors.reduce((n,r)=>n+r.steps.length-2+Number(r.kind==='well'),0)
    assert.equal(p.jumps,route.length+extra)
  }
})
test('Los pasillos se recorren a pie hasta el extremo o hasta cruzar la puerta del tesoro',()=>{
  const passages=platforms.filter(s=>s.type==='passage')
  assert.equal(passages.length,4)
  assert.ok(passages.some(s=>s.w>W*.85))
  for(const on of passages){
    const before=platforms[on.id-1],after=platforms[on.id+1]
    const dir=Math.sign(after.x-before.x)
    assert.ok(on.w>=400)
    assert.ok(Math.abs((after.x+after.w/2)-(before.x+before.w/2))>=on.w*.8)
    const x=on.x+(dir>0?RADIUS:on.w-RADIUS)
    const door=interiors.find(r=>r.entry===on.id&&r.kind==='door')
    const distance=door?Math.abs(door.x-x)-18:on.w-2*RADIUS
    const p={...newRun(),on,x,y:on.y,protectedTime:10,cleared:interiors.length}
    for(let i=0;i<8/DT&&dir*(p.x-x)<distance;i++){
      step(p,dir,false)
      assert.equal(p.on,on,'Interrupción en el pasillo '+on.id)
    }
    assert.ok(dir*(p.x-x)>=distance)
    if(door){
      step(p,dir,false)
      assert.equal(p.passage,door.id)
    }
    assert.equal(p.jumps,0)
  }
})
test('Cada sala contiene una ruta de saltos y enlaza con la siguiente',()=>{
  for(const [i,room] of wings.entries()){
    const indoor=platforms.slice(room.first,room.last+1)
    assert.ok(indoor.filter(s=>s.type!=='pier').length>=4,room.kind)
    for(const s of indoor){
      assert.equal(roomAt(s),room)
      assert.ok(s.x-s.travel>=room.l && s.x+s.w+s.travel<=room.r,'Ancho '+s.id)
      assert.ok(s.y-HEIGHT>=room.top && s.y<=room.floor,'Altura '+s.id)
      for(const x of [s.x-s.travel+RADIUS,s.x+s.w+s.travel-RADIUS]){
        assert.ok(s.y-HEIGHT>=room.top+room.ceiling(x-room.l),'Bóveda sobre '+s.id)
      }
    }
    assert.ok(room.terraces.length>=2)
    assert.equal(room.terraces[0].id,room.last+1)
    if(wings[i+1])assert.equal(room.terraces.at(-1).id+1,wings[i+1].first)
    for(const s of room.terraces)assert.equal(roofAt(s),room)
    assert.equal(roofY(room,room.l),room.top)
    assert.equal(roofY(room,room.r),room.top)
    assert.equal(roofY(room,room.ridge),room.top-room.rise)
  }
})
test('Las galerías se cruzan a pie y obligan a rodear el techo por el saliente lateral',()=>{
  const galleries=platforms.filter(s=>s.type==='gallery')
  assert.deepEqual(galleries.map(s=>roomAt(s).kind),['foundry','clock','archive','stars'])
  for(const on of galleries){
    const before=platforms[on.id-1],turn=platforms[on.id+1],roof=platforms[on.id+2]
    assert.equal(roof.type,'lintel')
    assert.equal(roomAt(roof),roomAt(on))
    const dir=Math.sign(turn.x-on.x)
    assert.equal(Math.sign(on.x-before.x),dir)
    assert.ok(dir>0?turn.x>roof.x+roof.w:turn.x+turn.w<roof.x)
    const x=on.x+(dir>0?RADIUS:on.w-RADIUS)
    const p={...newRun(),on,x,y:on.y,protectedTime:10}
    tick(p,Math.ceil((on.w-2*RADIUS)/(94*DT)),dir)
    assert.equal(p.on,on)
    assert.ok(dir*(p.x-x)>=on.w-2*RADIUS)
    const mid={...p,x:roof.x+roof.w/2}
    const events=[]
    tick(mid,max,0,true)
    while(!mid.on&&mid.elapsed-p.elapsed<2)step(mid,0,false,event=>events.push(event))
    assert.ok(events.includes('ceiling'),roomAt(on).kind)
    assert.equal(mid.on,on)
    const side=reach(p,turn)
    assert.ok(side,roomAt(on).kind)
    assert.equal(reach(side,roof)?.on,roof)
  }
})

test('Los recorridos interiores alternan el sentido de los saltos',()=>{
  const turns=wings.filter(room=>{
    const path=platforms.slice(room.first,room.last+1).filter(s=>s.type!=='pier')
    const centers=path.map(s=>s.x+s.w/2)
    return centers.some((x,i)=>i>0&&i<centers.length-1&&(x-centers[i-1])*(centers[i+1]-x)<0)
  })
  assert.ok(turns.length>=12)
})

test('La mesa y la alacena se apoyan en el suelo de la cocina y se sale por el balcón',()=>{
  const [kitchen]=wings
  for(const type of ['table','cupboard']){
    const prop=platforms.find(s=>s.type===type)
    assert.equal(roomAt(prop),kitchen)
    assert.equal(prop.y+prop.depth,kitchen.floor)
  }
  const [balcony,roof]=kitchen.terraces
  assert.equal(balcony.type,'balcony')
  assert.ok(balcony.x>=kitchen.r)
  assert.equal(roof.type,'tiles')
  assert.ok(Math.abs(roofY(kitchen,roof.x+roof.w/2)-roof.y)<10)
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
test('Caer al vacío devuelve al caballero a la bandera sin interrumpir la partida',()=>{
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
test('La vista de rotura muestra la reconstrucción completa desde un apoyo inferior',()=>{
  const p={...newRun(),...localPreview('?rotura').player},s=p.on
  assert.equal(s.type,'crack')
  assert.equal(p.cracks[s.id],0)
  tick(p,Math.round(BREAK_TIME/DT)-1)
  assert.equal(p.on,s)
  tick(p,2)
  assert.ok(missing(p,s)&&!p.on)
  tick(p,Math.round(3/DT)-2)
  assert.ok(missing(p,s))
  assert.ok(p.on&&p.on.y>s.y&&p.on.y-s.y<START)
  tick(p,2)
  assert.ok(!missing(p,s))
})
test('El último paso de la reconstrucción espera a que el caballero despeje la losa',()=>{
  const s=platforms.find(s=>s.type==='crack')
  const p={...newRun(),on:null,x:s.x+10,y:s.y+8,cracks:{[s.id]:0},elapsed:RESTORE_TIME-DT/2}
  step(p,0,false)
  assert.ok(overlaps(p,s)&&missing(p,s))
  p.x=s.x+s.w+RADIUS+1
  step(p,0,false)
  assert.ok(!missing(p,s))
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
      const p={...newRun(),on:null,cleared:interiors.length,protectedTime:DT*2,x:leftAt(s,0)+offset,y:head+HEIGHT+1,vy:-310}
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
    const p={...newRun(),on,x:w.face-w.dir*32,y:on.y,cleared:completedAt(on.id)}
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
    const p={...newRun(),on:s,cleared:interiors.length,protectedTime:2,x:leftAt(s,0)+2,y:s.y}
    for(let i=0;i<Math.floor((s.w-4)/(94*DT))&&!p.transition;i++)step(p,1,false)
    if(p.transition)assert.equal(interiors[p.passage-1].kind,'door')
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

test('El sonido sigue el recinto incluso en el aire y cambia al salir por el balcón',()=>{
  for(const room of wings){
    for(const s of platforms.slice(room.first,room.last+1)){
      const p={x:s.x+s.w/2,y:s.y}
      assert.equal(surroundings(p).kind,room.kind)
    }
  }
  const hearth={x:wings[0].fire,y:wings[0].floor-35}
  assert.ok(surroundings(hearth).fire>.9)
  assert.equal(surroundings(hearth).birds,false)
  assert.equal(surroundings({...hearth,x:576}).birds,true)
  assert.equal(surroundings({x:514,y:260},true).water,1)
  assert.ok(surroundings({x:400,y:START-2044}).wind>1)
})

test('Las botas siguen cada apoyo y cambian de sonido en el camino del roble',async()=>{
  const {stairs}=await import('./prologue.js')
  assert.deepEqual(stairs.map(s=>surface(s,s.x)),['stone','wood','stone','stone','stone'])
  assert.deepEqual([701,872,1140].map(x=>surface(stairs[4],x)),['earth','grass','earth'])
  assert.deepEqual([0,2,6,9,10,58].map(i=>surface(platforms[i])),['grass','wood','tiles','crack','carpet','ice'])
  const p=newRun()
  let count=0
  for(let i=0;i<42;i++){
    const {x,walk}=p
    step(p,-1,false)
    if(footfall(p,walk,x))count++
  }
  assert.equal(count,2)
  const walking={...p,walk:.05}
  assert.equal(footfall(walking,0,p.x-1),true)
  assert.equal(footfall(walking,0,p.x),false)
  for(const stop of [{on:null},{down:true},{charging:true},{flying:true},{respawning:1}]){
    assert.equal(footfall({...walking,...stop},0,p.x-1),false)
  }
})

test('Se puede pasar junto a los viajeros, leer sus diarios y volver a abrirlos',()=>{
  assert.equal(encounters.filter(person=>person.entries).length,3)
  assert.equal(encounters.filter(person=>person.speech).length,1)
  for(const person of encounters){
    const {x,on}=person
    assert.equal(on.type,'passage')
    assert.ok(x-46>on.x&&x+46<on.x+on.w)
    const p={...newRun(),on,y:on.y,x:x-65}
    assert.equal(openEncounter(p),null)
    for(let i=0;i<80;i++)step(p,1,false)
    assert.equal(nearby(p),person)
    const first=openEncounter(p)
    assert.equal(first.person,person)
    for(const state of [{on:null},{on:platforms[0]},{flying:true},{down:true},{respawning:1},{charging:true}]){
      assert.equal(openEncounter({...p,...state}),null)
    }
    if(person.entries)assert.equal(person.entries.length,3)
    assert.notEqual(openEncounter(p),first)
    for(let i=0;i<90;i++)step(p,1,false)
    assert.equal(openEncounter(p),null)
    assert.equal(p.on,on)
  }
})

test('Don Lope deja completar cada parlamento sin gastar tiempo de escalada',()=>{
  const {x,on,speech}=encounters.find(person=>person.speech)
  const p={...newRun(),on,x,y:on.y,elapsed:73}
  const before={...p}
  const reading=openEncounter(p)
  for(let i=0;i<speech.length;i++){
    assert.equal(reading.page,i)
    assert.equal(reading.shown,0)
    const sounds=[]
    for(let tick=0;tick<36;tick++)speak(reading,(_,n)=>sounds.push(n))
    assert.ok(sounds.length)
    assert.equal(nextPage(reading),false)
    assert.ok(pageComplete(reading))
    assert.equal(nextPage(reading),i===speech.length-1)
  }
  assert.deepEqual(p,before)
  assert.equal(openEncounter(p).page,0)
})

test('El anciano escribe letra a letra, respira entre frases y espera al jugador',async()=>{
  const {dungeon,progress,advance,lines,pageComplete}=await import('./prologue.js')
  const state=dungeon()
  state.phase='talk'
  for(const [page,rows] of lines.entries()){
    const text=rows.join('')
    assert.equal(state.page,page)
    assert.equal(state.shown,0)
    const sounds=[],times=[],start=state.age
    const emit=(id,i)=>{
      assert.equal(id,'speech')
      assert.equal(i,state.shown-1)
      assert.match(text[i],/[A-ZÁÉÍÓÚÑ]/)
      sounds.push(i)
    }
    for(let i=0;i<5/DT&&!pageComplete(state);i++){
      const before=state.shown
      progress(state,0,false,emit)
      if(state.shown!==before){
        assert.equal(state.shown,before+1)
        times.push(i*DT)
      }
    }
    assert.equal(times.length,text.length)
    assert.ok(sounds.length>0&&sounds.length<text.length)
    let end=0
    for(const row of rows.slice(0,-1)){
      end+=row.length
      assert.ok(times[end]-times[end-1]>.1)
    }
    if(text==='«MAÑANA».'){
      assert.ok(times[6]-times[1]>.6)
      assert.ok(state.age-start-times.at(-1)>.55)
    }
    const pause=text.indexOf('...')
    if(pause>=0&&pause+3<text.length)assert.ok(times[pause+3]-times[pause+2]>.25)
    for(let i=0;i<120;i++)progress(state,0,false,()=>assert.fail('Voz tras terminar la frase'))
    assert.equal(state.voice,0)
    assert.equal(state.phase,'talk')
    advance(state)
  }
  assert.equal(state.phase,'sit')
})

test('Cuatro saltos en la mazmorra, conversación y salida sin afectar al récord',async()=>{
  const {dungeon,progress,advance,stairs,lines,guide,meetingX,vistaX}=await import('./prologue.js')
  for(const walk of [0,30,200]){
    const state=dungeon()
    function run(n,dir=0,hold=false){
      for(let i=0;i<n;i++)progress(state,dir,hold,()=>{})
    }
    const seated=state.p.x
    run(210)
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
      run(3)
      // The first press reveals the remaining text, even on the last page.
      assert.ok(state.shown>0&&state.shown<lines[page].join('').length)
      advance(state)
      assert.equal(state.shown,lines[page].join('').length)
      assert.equal(state.voice,0)
      assert.equal(state.page,page)
      assert.equal(state.phase,'talk')
      progress(state,0,false,()=>assert.fail('Voz al saltar el texto'))
      advance(state)
    }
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

test('El título encuadra el puente y la cámara entrega el control en la primera bandera',async()=>{
  const {approach,approachTime,bridgeWidth}=await import('./prologue.js')
  const p=newRun()
  let frame=approach(p,0)
  assert.equal(frame.pan,bridgeWidth)
  assert.ok(frame.pan>480) // Width visible at the title's initial zoom.
  assert.equal(frame.actor.x+frame.pan,240)
  for(let t=DT;t<approachTime;t+=DT){
    const next=approach(p,t)
    assert.ok(next.pan>=0&&next.pan<=frame.pan)
    assert.ok(next.actor.x>=frame.actor.x&&next.actor.x<=p.x)
    assert.equal(next.actor.y,START)
    frame=next
  }
  const end=approach(p,approachTime)
  assert.equal(end.pan,0)
  assert.equal(end.turn,1)
  assert.deepEqual(end.actor,p)
  assert.deepEqual(p,newRun())
})

test('El reloj avanza con el tiempo de juego y mantiene las proporciones de las agujas',()=>{
  const tau=Math.PI*2
  for(const time of [0,23.99,119,3024,86400]){
    const previous=hands(time)
    assert.deepEqual(previous,hands(time))
    for(const [i,period] of [43200,3600,60].entries()){
      const delta=(hands(time+1)[i]-previous[i]+tau)%tau
      assert.ok(Math.abs(delta-tau/period)<1e-10)
      assert.ok(Math.abs(hands(time+period)[i]-previous[i])<1e-10)
    }
  }
})

test('Las ruedas engranadas giran en sentido contrario sin perder el paso',()=>{
  const drive={x:0,y:0,r:70,speed:.094,phase:0}
  const pinion=mesh(drive,95,24,28)
  const output=mesh(pinion,88,112,60)
  for(const [a,b] of [[drive,pinion],[pinion,output]]){
    assert.ok(a.speed*b.speed<0)
    assert.ok(Math.abs(a.speed*a.r+b.speed*b.r)<1e-10)
    const direction=Math.atan2(b.y-a.y,b.x-a.x)
    for(const t of [0,1.35,629]){
      const left=(direction-a.phase-a.speed*t)*a.r
      const right=(direction+Math.PI-b.phase-b.speed*t)*b.r
      // One side is centered on a tooth when the other is in a gap.
      assert.ok(Math.abs(Math.cos((left+right)/2)+1)<1e-10)
    }
  }
})
test('La reja exige un rebote y caer al agua permite repetir solo el último salto',async()=>{
  const {dungeon,progress,stairs}=await import('./prologue.js')
  const state=dungeon(),events=[]
  function run(n,dir=0,hold=false){
    for(let i=0;i<n;i++)progress(state,dir,hold,id=>events.push(id))
  }
  function jump(dir,ticks=max){
    run(ticks,dir,true)
    run(130)
  }
  run(210)
  jump(1)
  jump(1)
  jump(1)
  assert.equal(state.p.on,stairs[2])
  assert.equal(state.open,0)
  assert.ok(!events.includes('ricochet'))
  jump(-1)
  assert.equal(state.p.on,stairs[3])
  assert.equal(state.open,1)
  assert.equal(events.filter(id=>id==='ricochet').length,1)
  run(200,1)
  jump(1,8)
  assert.ok(events.includes('splash'))
  assert.equal(state.p.on,stairs[3])
  jump(1)
  assert.equal(state.index,4)
})
