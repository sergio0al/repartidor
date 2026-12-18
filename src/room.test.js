import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {newRun} from './climb.js'
import {roomCode,normalizeCode,Room,snapshot,readPose} from './room.js'

// Deliver events in a controlled order so two guests can compete for the same slot.
class Channel extends EventEmitter {
  open=false
  sent=[]
  dataChannel={bufferedAmount:0}
  connect(){
    this.open=true
    this.emit('open')
  }
  send(data){this.sent.push(data)}
  receive(data){this.emit('data',data)}
  close(){
    if(!this.open)return
    this.open=false
    this.emit('close')
  }
}
class FakePeer extends EventEmitter {
  constructor(id){
    super()
    this.id=id
  }
  connect(id,options){
    this.target=id
    this.outgoing=Object.assign(new Channel(),options)
    return this.outgoing
  }
  invite(){
    const channel=new Channel()
    channel.label='cima-duo-v1'
    this.emit('connection',channel)
    return channel
  }
  destroy(){
    this.destroyed=true
    this.emit('close')
  }
}
function create(t,host){
  const events=[]
  const room=new Room(FakePeer,host,'ABC234',{},(state,text)=>events.push({state,text}))
  t.after(()=>room.close())
  room.peer.emit('open')
  return {room,peer:room.peer,events}
}
test('El código de sala tiene seis caracteres legibles y admite minúsculas',()=>{
  for(let i=0;i<100;i++){
    const code=roomCode()
    assert.match(code,/^[A-HJ-NP-Z2-9]{6}$/)
    assert.equal(normalizeCode(code),code)
  }
  assert.equal(normalizeCode(' abc-234 '),'ABC234')
  for(const code of ['','000000','ABCDEF1','abc','IO12*@'])assert.equal(normalizeCode(code),'')
})
test('El anfitrión reserva una sola plaza antes de confirmar la entrada',t=>{
  const {room,peer,events}=create(t,true)
  const a=peer.invite(),b=peer.invite()
  room.start()
  assert.equal(room.state,'waiting')
  b.connect()
  a.connect()
  assert.equal(b.sent[0].type,'welcome')
  assert.equal(a.sent[0].type,'full')
  a.receive({type:'ready'})
  a.receive({type:'leave'})
  a.close()
  assert.equal(room.state,'waiting')
  b.receive({type:'ready'})
  assert.equal(room.state,'ready')
  room.start()
  room.start()
  assert.equal(events.filter(e=>e.state==='playing').length,1)
  assert.equal(b.sent.filter(m=>m.type==='start').length,1)
  const extra=peer.invite()
  extra.connect()
  assert.equal(extra.sent[0].type,'full')
  extra.receive(snapshot({...newRun(),x:345},false))
  assert.equal(room.to,undefined)
  peer.emit('error',{type:'webrtc'})
  assert.equal(room.channel,b)
  b.close()
  assert.equal(room.state,'closed')
  assert.ok(peer.destroyed)
  assert.match(events.at(-1).text,/salido/)
})
test('Antes de empezar se puede sustituir al invitado sin cambiar el código',t=>{
  const {room,peer}=create(t,true)
  const first=peer.invite()
  first.connect()
  first.receive({type:'ready'})
  first.receive({type:'leave'})
  assert.equal(room.state,'waiting')
  assert.ok(!peer.destroyed)
  const second=peer.invite()
  second.connect()
  second.receive({type:'ready'})
  first.receive({type:'leave'})
  assert.equal(room.channel,second)
  assert.equal(room.state,'ready')
})
test('Solo el anfitrión inicia y cada cliente envía únicamente su propio personaje',t=>{
  const {room,peer,events}=create(t,false)
  const channel=peer.outgoing
  assert.equal(peer.target,'cima-v4-ABC234')
  channel.connect()
  channel.receive({type:'start',delay:0})
  assert.equal(room.state,'connecting')
  channel.receive({type:'welcome'})
  room.start()
  channel.receive({type:'start',delay:-2})
  assert.equal(room.state,'ready')
  channel.receive({type:'start',delay:10})
  assert.equal(room.state,'playing')
  const p=newRun()
  const then=performance.now()
  channel.receive(snapshot({...p,x:135},true))
  room.frame(p,false,then+80)
  room.frame(p,false,then+84)
  assert.equal(channel.sent.filter(m=>m.type==='pose').length,1)
  assert.equal(room.rival.x,135)
  assert.equal(room.rival.paused,true)
  assert.deepEqual(p,newRun())
  channel.receive({type:'leave'})
  assert.ok(peer.destroyed)
  assert.match(events.at(-1).text,/cerrado/)
})
test('Una sala llena o inexistente cierra la conexión del invitado sin iniciar la partida',t=>{
  const guest=create(t,false),missing=create(t,false)
  guest.peer.outgoing.connect()
  guest.peer.outgoing.receive({type:'full'})
  assert.match(guest.events.at(-1).text,/llena/)
  missing.peer.emit('error',{type:'peer-unavailable'})
  assert.match(missing.events.at(-1).text,/no encontrada/)
  for(const {peer,room} of [guest,missing]){
    assert.equal(room.state,'closed')
    assert.ok(peer.destroyed)
  }
})
test('Un mensaje remoto no puede inyectar estado del juego ni coordenadas inválidas',()=>{
  const pose=snapshot(newRun(),false)
  for(const inside of [-1,4,1.5,'1',null])assert.equal(readPose({...pose,inside}),null)
  for(const inside of [0,1,2,3]){
    const frame=snapshot({...newRun(),inside,cleared:3},false)
    assert.equal(readPose(frame).inside,inside)
    assert.ok(!('cleared' in frame))
  }
  for(const invalid of [{x:-1},{vx:Infinity},{y:NaN},{charge:2},{face:0},{walk:'1'},{rescue:'unknown'},{on:{}},{down:1}]){
    assert.equal(readPose({...pose,...invalid}),null)
  }
  const clean=readPose({...pose,cracks:{9:0},flying:true,record:1000,assisted:true})
  assert.ok(clean.rival)
  for(const key of ['cracks','record','flying','assisted'])assert.ok(!(key in clean))
})
