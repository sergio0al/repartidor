import {roomCode,normalizeCode,peerOptions,Room} from './room.js'
import {newRun} from './climb.js'
import {box} from './stone.js'
import {knight} from './knight.js'
import {label,panel,ribbon,crest} from './ui.js'

export function createLobby(start,disconnected){
  const dialog=document.querySelector('#room')
  const c=dialog.querySelector('canvas').getContext('2d')
  const form=dialog.querySelector('form')
  const status=dialog.querySelector('[role=status]')
  const red={...newRun(),x:47,y:79}
  const blue={...red,rival:true,x:272,face:-1}
  let choice,field,room,code='',message='',stage='',host=false,version=0
  let buttons=[],copied=false
  const position=(el,x,y,w,h)=>Object.assign(el.style,{
    left:x/320*100+'%',top:y/300*100+'%',width:w/320*100+'%',height:h/300*100+'%'
  })
  function button(text,y,run,primary=false,disabled=false){
    const el=document.createElement('button')
    const h=primary?34:30
    el.type='button'
    el.ariaLabel=text
    el.disabled=disabled
    el.onclick=run
    el.onfocus=el.onpointerenter=()=>{if(!disabled)choice=el}
    position(el,45,y,230,h)
    form.append(el)
    buttons.push({el,text,y,h,primary})
  }
  function input(y,readonly){
    field=document.createElement('input')
    field.ariaLabel='Código de sala'
    field.placeholder='------'
    field.readOnly=readonly
    field.autocapitalize='characters'
    field.spellcheck=false
    field.enterKeyHint='go'
    field.value=code
    field.onfocus=()=>{choice=field;if(readonly)field.select()}
    field.oninput=()=>{
      code=field.value=field.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)
      message=status.textContent=''
    }
    position(field,54,y,212,36)
    form.append(field)
  }
  async function copy(){
    const current=field
    try{
      await navigator.clipboard.writeText(code)
      if(current!==field)return
      copied=true
      message=''
      status.textContent='Código copiado'
    }catch{
      if(current!==field)return
      current.focus()
      message=status.textContent='Selecciona el código para copiarlo.'
    }
  }
  function show(next,notice=''){
    stage=next
    form.replaceChildren()
    buttons=[]
    choice=field=null
    message=notice
    let announcement=''
    if(stage==='choose'){
      button('Crear sala',92,()=>connect(true),true)
      input(153,false)
      button('Unirse',198,join)
      button('Volver',257,exit)
    }else if(stage==='connecting'){
      announcement=host?'Creando sala...':'Buscando sala...'
      button('Cancelar',253,back)
    }else{
      input(111,true)
      button('Copiar código',153,copy)
      const ready=stage==='ready'
      announcement=ready?(host?'Invitado conectado':'Esperando al anfitrión'):'Esperando al invitado'
      if(host)button('Empezar',212,()=>room.start(),true,!ready)
      button('Salir de la sala',256,back)
    }
    status.textContent=message||announcement
    const active=buttons.find(b=>b.primary&&!b.el.disabled)??buttons[0]
    active.el.focus({preventScroll:true})
  }
  function join(){
    if(!normalizeCode(code)){
      message=status.textContent='Escribe un código válido de 6 caracteres.'
      field.focus()
      return
    }
    connect(false)
  }
  async function connect(creating){
    host=creating
    code=host?roomCode():normalizeCode(code)
    copied=false
    const id=++version
    show('connecting')
    try{
      const {Peer}=await import('peerjs')
      if(id!==version)return
      room=new Room(Peer,host,code,peerOptions(import.meta.env),(state,notice)=>{
        if(id!==version)return
        if(state==='playing'){
          const match=room
          room=null
          dialog.close()
          start(match)
        }else if(state==='error'){
          if(!dialog.open){disconnected(notice);return}
          room=null
          if(host)code=''
          show('choose',notice)
        }else show(state,notice)
      })
    }catch{
      if(id===version)show('choose','No se pudo iniciar PeerJS.')
    }
  }
  function clear(){
    version++
    room?.close()
    room=null
    code=''
  }
  function exit(){
    clear()
    dialog.close()
  }
  function back(){
    clear()
    show('choose')
  }
  form.onsubmit=e=>{
    e.preventDefault()
    if(stage==='choose')join()
    else if(host&&stage==='ready')room.start()
  }
  dialog.oncancel=e=>{
    e.preventDefault()
    if(stage==='choose')exit()
    else back()
  }
  dialog.onkeydown=e=>{
    if(e.key==='Enter'&&e.target===field){form.onsubmit(e);return}
    if(!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    const targets=[...form.querySelectorAll('button:enabled,input:not([readonly])')]
    const i=targets.indexOf(e.target)
    targets[(i+(e.key==='ArrowDown'?1:-1)+targets.length)%targets.length].focus()
  }

  function draw(t){
    c.clearRect(0,0,320,300)
    panel(c,8,19,304,278,'#191731f7','#d89555')
    box(c,'#53405b',14,25,292,1)
    box(c,'#391e40',14,288,292,2)
    crest(c,160,20)
    knight(c,red,t)
    knight(c,blue,t)
    for(const x of [25,251]){
      box(c,'#ae7757',x,80,44)
      box(c,'#604056',x+6,81,32,2)
    }
    label(c,'SALA PRIVADA',160,40,'#ffdb85',2)
    label(c,stage==='choose'?'2 JUGADORES':host?'ANFITRIÓN':'INVITADO',160,65,'#efcca2')
    const selecting=stage==='choose'
    if(stage==='connecting'){
      label(c,host?'CREANDO SALA':'BUSCANDO SALA',160,139,'#ffe7bd',2)
      for(let i=0;i<3;i++)box(c,i===Math.floor(t*4)%3?'#fff5b4':'#96536b',146+i*12,170,5,5)
    }else{
      const y=selecting?153:111
      label(c,selecting?'O ENTRA CON UN CÓDIGO':'CÓDIGO DE SALA',160,y-15,'#edc28f')
      panel(c,53,y,214,36,'#0e1229',choice===field?'#a0f8ff':'#675675')
      if(!selecting){
        const ready=stage==='ready'
        const text=ready?(host?'INVITADO CONECTADO':'ANFITRIÓN CONECTADO'):'ESPERANDO AL INVITADO'
        label(c,message?message.toUpperCase():(ready?'2/2   ':'1/2   ')+text,160,193,ready?'#8efad6':'#ffe6b4')
        if(!host)label(c,'EL ANFITRIÓN INICIA LA PARTIDA',160,223,'#b3e5ff')
      }
    }
    for(const {el,text,y,h,primary} of buttons){
      const hot=choice===el
      if(primary&&!el.disabled)ribbon(c,45,y,230,h)
      else if(y<250||hot)panel(c,45,y,230,h,hot?'#493361':'#292342',hot?'#ffe098':'#744e60')
      const title=copied&&y===153?'Copiado':text
      label(c,title.toUpperCase(),160,y+(h-14)/2,el.disabled?'#887b99':hot?'#fff7c0':y>=250?'#dabca9':'#ffe8cd',2)
    }
    if(selecting&&message)label(c,message.toUpperCase(),160,238,'#ffac80')
  }
  return {
    get open(){return dialog.open},
    openRoom(){
      dialog.showModal()
      show('choose')
    },
    draw,exit
  }
}
