import {flags,meters,summit} from './climb.js'

// Convenience flag for the local game only. Never store the password.
const sessionKey='cima-admin-local'
function remembered(){
  try{return localStorage.getItem(sessionKey)==='1'}catch{return false}
}
const salt=Uint8Array.from(atob('W/aYbgdXBA2nNYbfh6nsjA=='),ch=>ch.charCodeAt(0))
export async function verify(value){
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(value),'PBKDF2',false,['deriveBits'])
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',salt,hash:'SHA-256',iterations:600000},key,256)
  return btoa(String.fromCharCode(...new Uint8Array(bits)))==='nixtXQph2wBRBzuBeMhA/U8pjApfDvg0SwuPP0IBTno='
}

const help=[
  'Comandos de administrador',
  'fantasma\tPrueba una carrera sin guardar récords',
  'volar\tActiva o desactiva el vuelo con WASD',
  'banderas\tLista las banderas y su altura',
  'bandera <n>\tViaja a la bandera indicada',
  'inicio\tVuelve a la salida',
  'final\tLlega a la corona',
  'cls\tLimpia la terminal',
  'bloquear\tCierra la sesión',
  'salir\tCierra la terminal',
  'F2 o Esc para cerrar'
].join('\n')

export function command(value){
  const text=value.trim().toLowerCase().replace(/^\//,'')
  if(text==='ayuda'||text==='help')return {message:help}
  if(text==='cls'||text==='clear')return {clear:true}
  if(text==='salir'||text==='bloquear'||text==='logout')return {close:true,lock:text!=='salir'}
  if(text==='volar'||text==='fly')return {fly:true}
  if(text==='fantasma'||text==='ghost')return {ghostDemo:true}
  if(text==='final'||text==='cima')return {destination:summit}
  if(text==='inicio')return {destination:flags[0]}
  if(text==='banderas')return {message:flags.map((s,i)=>
    String(i+1).padStart(2)+'   '+meters(s.y)+' m'+(i===0?'   Salida':'')).join('\n')}
  const match=/^(?:bandera|tp)\s+(\d+)$/.exec(text)
  if(match&&flags[+match[1]-1])return {destination:flags[+match[1]-1]}
  if(/^(?:bandera|tp)\b/.test(text))return {message:'Usa bandera N con un número del 1 al '+flags.length+'.'}
  return {unknown:true,message:'Comando desconocido. Escribe ayuda para ver los comandos.'}
}

export function setupAdmin(onAction,onToggle){
  const panel=document.querySelector('#admin')
  const log=panel.querySelector('[role=log]')
  const form=panel.querySelector('form')
  const field=form.querySelector('input')
  const history=[]
  let unlocked=remembered(),session=0,cursor=0,draft=''
  function print(text){
    const block=document.createElement('div')
    for(const row of text.split('\n')){
      const line=document.createElement('div')
      if(row.includes('\t')){
        line.className='entry'
        for(const cell of row.split('\t')){
          const span=document.createElement('span')
          span.textContent=cell
          line.append(span)
        }
      }else line.textContent=row
      block.append(line)
    }
    log.append(block)
    if(log.childElementCount>40)log.firstElementChild.remove()
    log.scrollTop=log.scrollHeight
  }
  function prompt(welcome=false){
    cursor=history.length
    draft=''
    field.value=''
    field.readOnly=false
    field.type=unlocked?'text':'password'
    field.ariaLabel=unlocked?'Comando':'Clave'
    if(!unlocked||welcome){
      log.replaceChildren()
      if(welcome){
        print('Sesión de administrador iniciada. Escribe «ayuda».\nEl vuelo y los viajes desactivan el récord de esta partida.')
        print(help)
      }
      else print('Introduce la contraseña de administrador.\nF2 o Esc para cerrar')
    }
    log.scrollTop=log.scrollHeight
    field.focus()
  }
  function close(){
    session++
    field.value=''
    panel.close()
    onToggle(false)
  }
  panel.onclick=e=>{
    const r=panel.getBoundingClientRect()
    if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))close()
    else if(!window.getSelection()?.toString())field.focus()
  }
  field.onkeydown=e=>{
    if(!unlocked||!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    if(cursor===history.length)draft=field.value
    cursor=Math.max(0,Math.min(history.length,cursor+(e.key==='ArrowUp'?-1:1)))
    field.value=history[cursor]??draft
    field.setSelectionRange(field.value.length,field.value.length)
  }
  panel.oncancel=e=>{e.preventDefault();close()}
  form.onsubmit=async e=>{
    e.preventDefault()
    if(field.readOnly||!field.value)return
    const value=field.value
    field.value=''
    if(!unlocked){
      field.readOnly=true
      const current=session
      try{
        const valid=await verify(value)
        if(session!==current)return
        if(valid){
          unlocked=true
          try{localStorage.setItem(sessionKey,'1')}catch{}
          prompt(true)
        }
        else print('Contraseña incorrecta.')
      }catch{
        if(session===current)print('Abre el juego en localhost o mediante HTTPS para comprobar la clave.')
      }finally{
        if(session===current){field.readOnly=false;field.focus()}
      }
      return
    }
    const input=value.trim()
    if(!input)return
    const result=command(input)
    // Keep only commands, never the sign-in input.
    if(!result.unknown){
      if(history.at(-1)!==input)history.push(input)
      if(history.length>50)history.shift()
      print('> '+input)
    }
    cursor=history.length
    draft=''
    if(result.clear){log.replaceChildren();field.focus();return}
    if(result.message){
      print(result.message)
      field.focus()
      return
    }
    if(result.lock){
      try{localStorage.removeItem(sessionKey)}catch{}
      lock()
    }
    close()
    if(!result.close)onAction(result)
  }
  function lock(){
    unlocked=false
    history.length=0
    log.replaceChildren()
  }
  window.addEventListener('storage',e=>{
    if((e.key===sessionKey||e.key===null)&&!remembered()){
      lock()
      if(panel.open)close()
    }
  })
  return {
    get open(){return panel.open},
    toggle(){
      if(panel.open)return close()
      onToggle(true)
      panel.showModal()
      prompt(unlocked&&!log.childElementCount)
    }
  }
}
