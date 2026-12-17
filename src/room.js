import {W,H,summit,newRun,RESPAWN_TIME,rescueTypes,COURSE_VERSION} from './climb.js'
import {interiors} from './interiors.js'

const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const prefix='cima-v'+COURSE_VERSION+'-'
const label='cima-duo-v1'

export function roomCode(){
  return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>alphabet[n%32]).join('')
}
export function normalizeCode(value){
  const code=value.toUpperCase().replace(/[\s-]/g,'')
  return code.length===6&&[...code].every(c=>alphabet.includes(c))?code:''
}

// Create the WebRTC client only on request. The public PeerServer handles
// signalling by default. A deployment can point both players to its own server.
export function peerOptions(env){
  if(!env.VITE_PEER_HOST)return {}
  const secure=env.VITE_PEER_SECURE!=='false'
  return {host:env.VITE_PEER_HOST,port:Number(env.VITE_PEER_PORT)||(secure?443:80),
    path:env.VITE_PEER_PATH||'/',secure}
}

// Send only the pose. A remote player can never edit local physics, progress,
// input, or platform state. The bounds also protect the pixel drawing loops.
const ranges={
  x:[0,W],y:[summit.y-200,H+64],vx:[-1200,1200],vy:[-1200,1200],
  charge:[0,1],walk:[0,1e7],air:[0,1e7],power:[0,1],impact:[0,1],
  slide:[-200,200],recoil:[0,1],rising:[0,1],respawning:[0,RESPAWN_TIME],
  fallX:[0,W],inside:[0,interiors.length]
}
const flags=['charging','down','hard','wake','won']
export function snapshot(p,paused){
  const frame={type:'pose',face:p.face,on:!!p.on,paused,rescue:p.rescue}
  for(const key in ranges)frame[key]=Math.round(p[key]*1000)/1000
  for(const key of flags)frame[key]=!!p[key]
  return frame
}
export function readPose(data){
  if(!data||data.type!=='pose'||!Number.isInteger(data.inside)||![1,-1].includes(data.face)||
    typeof data.on!=='boolean'||typeof data.paused!=='boolean'||
    (data.rescue!==null&&!rescueTypes.includes(data.rescue)))return null
  const p={face:data.face,on:data.on,paused:data.paused,rescue:data.rescue,rival:true}
  for(const key in ranges){
    const value=data[key],[min,max]=ranges[key]
    if(!Number.isFinite(value)||value<min||value>max)return null
    p[key]=value
  }
  for(const key of flags){
    if(typeof data[key]!=='boolean')return null
    p[key]=data[key]
  }
  return p
}

const interval=50
export class Room {
  constructor(Peer,host,code,options,notify){
    this.host=host
    this.code=code
    this.notify=notify
    this.state='connecting'
    this.rival={...newRun(),rival:true}
    this.lastSent=-Infinity
    const id=host?prefix+code:'cima-guest-'+roomCode()+roomCode()
    const peer=this.peer=new Peer(id,options)
    this.timeout=setTimeout(()=>this.fail('No se pudo conectar. Inténtalo otra vez.'),18000)
    peer.on('open',()=>{
      if(this.state!=='connecting')return
      if(host){
        clearTimeout(this.timeout)
        this.change('waiting')
      }else{
        const channel=peer.connect(prefix+code,{label,reliable:true,serialization:'json'})
        if(channel)this.listen(channel)
        else this.fail('No se pudo contactar con la sala.')
      }
    })
    peer.on('connection',channel=>{
      if(!host||channel.label!==label){channel.close();return}
      this.listen(channel)
    })
    peer.on('call',call=>call.close())
    peer.on('error',error=>{
      // A failed extra connection must never evict a connected guest.
      if(this.channel?.open||this.state==='closed')return
      if(host&&this.state==='waiting'&&['peer-unavailable','webrtc'].includes(error.type))return
      if(error.type==='peer-unavailable')this.fail('Sala no encontrada. Revisa el código.')
      else if(error.type==='unavailable-id')this.fail('Código en uso. Vuelve a crear la sala.')
      else this.fail('No se pudo conectar al servidor.')
    })
    peer.on('disconnected',()=>{
      if(!this.channel?.open)this.fail('Se perdió la conexión con el servidor.')
    })
    peer.on('close',()=>this.fail('Se cerró la conexión.'))
  }
  change(state,message){
    this.state=state
    this.notify(state,message)
  }
  listen(channel){
    // The guest already has an overall timeout, including server lookup.
    const opening=this.host?setTimeout(()=>channel.close(),16000):null
    channel.on('open',()=>{
      clearTimeout(opening)
      if(this.state==='closed'){channel.close();return}
      // Claim the only guest slot atomically, before accepting any messages.
      if(this.channel||this.state==='playing'){
        channel.send({type:'full'})
        setTimeout(()=>channel.close(),500)
        return
      }
      this.channel=channel
      this.lastSeen=performance.now()
      this.heartbeat=setInterval(()=>{
        if(performance.now()-this.lastSeen>30000)this.lost(channel)
        else this.send({type:'ping'})
      },3000)
      if(this.host){
        this.welcomeAt=performance.now()
        this.send({type:'welcome'})
        this.timeout=setTimeout(()=>this.lost(channel),7000)
      }
    })
    channel.on('data',data=>{
      if(this.channel===channel&&channel.open&&data)this.receive(data)
    })
    const ended=()=>{
      clearTimeout(opening)
      if(this.channel===channel)this.lost(channel)
      else if(!this.host&&this.state==='connecting')this.fail('No se pudo entrar en la sala.')
    }
    channel.on('close',ended)
    channel.on('error',ended)
  }
  send(data){
    if(!this.channel?.open)return false
    this.channel.send(data)
    return true
  }
  receive(data){
    const now=performance.now()
    this.lastSeen=now
    if(data.type==='ping')return this.send({type:'pong'})
    if(data.type==='leave')return this.lost(this.channel)
    if(!this.host&&this.state==='connecting'){
      if(data.type==='full')return this.fail('Sala llena. Ya hay dos jugadores.')
      if(data.type!=='welcome')return
      clearTimeout(this.timeout)
      this.send({type:'ready'})
      this.change('ready')
    }else if(this.host&&this.state==='waiting'&&data.type==='ready'){
      clearTimeout(this.timeout)
      this.delay=Math.min(500,(now-this.welcomeAt)/2)
      this.change('ready')
    }else if(!this.host&&this.state==='ready'&&data.type==='start'){
      if(Number.isFinite(data.delay)&&data.delay>=0&&data.delay<=500)this.begin(data.delay)
    }else if(this.state==='playing'){
      const pose=readPose(data)
      if(!pose)return
      const prev=this.rival
      const jump=prev.inside!==pose.inside||Math.abs(prev.x-pose.x)>70||Math.abs(prev.y-pose.y)>90||!!prev.respawning!==!!pose.respawning
      this.from=jump?pose:prev
      this.to=pose
      this.received=now
    }
  }
  start(){
    if(!this.host||this.state!=='ready')return
    if(this.send({type:'start',delay:this.delay}))this.begin(0)
  }
  begin(delay){
    // Both clients cover the menu transition before the three-second countdown.
    this.goAt=performance.now()+4800-delay
    this.change('playing')
  }
  frame(p,paused,now){
    if(this.state!=='playing')return
    if(now-this.lastSent>=interval&&!this.channel.bufferSize&&this.channel.dataChannel?.bufferedAmount<16384){
      this.lastSent=now
      this.send(snapshot(p,paused))
    }
    if(!this.to)return
    const u=Math.max(0,Math.min(1,(now-this.received)/interval))
    const {x,y}=this.from
    this.rival={...this.to,x:x+(this.to.x-x)*u,y:y+(this.to.y-y)*u}
  }
  lost(channel){
    if(this.channel!==channel||this.state==='closed')return
    clearTimeout(this.timeout)
    clearInterval(this.heartbeat)
    this.channel=null
    channel.close()
    if(this.host&&this.state!=='playing'&&!this.peer.disconnected)this.change('waiting','El invitado ha salido.')
    else this.fail(this.host?'El invitado ha salido.':'El anfitrión ha cerrado la sala.')
  }
  fail(message){
    if(this.state==='closed')return
    this.close()
    this.notify('error',message)
  }
  close(){
    if(this.state==='closed')return
    this.state='closed'
    clearTimeout(this.timeout)
    clearInterval(this.heartbeat)
    this.send({type:'leave'})
    this.channel=null
    this.peer.destroy()
  }
}
