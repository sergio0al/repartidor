import { useEffect, useRef, useState } from 'react'
import { level1 } from './level1.js'
import { SPRITE, loadImage } from './sprites.js'
import { createState, step, pickFrame, resetPlayer, PLAYER_W, PLAYER_H } from './engine.js'
import { music } from './music.js'
import { sfx } from './sfx.js'
import { Menu } from './Menu.jsx'
import { loadSettings, saveSettings } from './settings.js'

const W = level1.width
const H = level1.height
const DT = 1 / 120 // paso fijo de física

const TEXT = 'text-[clamp(8px,1.1vw,14px)]'

export default function Game() {
  const canvasRef = useRef(null)
  const stateRef = useRef(createState(level1))
  const inputRef = useRef({ left: false, right: false, jump: false })
  const debugRef = useRef(false)
  const [hud, setHud] = useState({ started: false, won: false, jumps: 0, falls: 0, time: 0, loaded: false, fly: false })

  // Pantallas: 'menu' (inicio), 'playing', 'paused' y 'settings'
  const [screen, setScreen] = useState('menu')
  const screenRef = useRef('menu')
  const settingsFrom = useRef('menu') // a qué pantalla vuelve "Volver" en ajustes
  const go = (to) => {
    screenRef.current = to
    setScreen(to)
  }

  // ---------- Ajustes ----------
  const [settings, setSettings] = useState(loadSettings)
  const set = (k, v) => setSettings((st) => ({ ...st, [k]: v }))
  const toggleMute = () => setSettings((st) => ({ ...st, muted: !st.muted }))
  useEffect(() => {
    music.setVolume(settings.music / 100)
    music.setSfxVolume(settings.sfx / 100)
    music.setMuted(settings.muted)
    saveSettings(settings)
  }, [settings])

  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement)
  useEffect(() => {
    const on = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])
  const setFull = (v) => {
    if (v && !document.fullscreenElement) document.documentElement.requestFullscreen?.().catch(() => {})
    if (!v && document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
  }

  // ---------- Acciones de los menús ----------
  const clearInput = () => Object.assign(inputRef.current, { left: false, right: false, jump: false, up: false, down: false })
  const newGame = () => {
    const s = stateRef.current
    s.won = false
    s.fly = false
    s.paused = false
    s.started = true
    s.stats = { jumps: 0, falls: 0, time: 0 }
    sfx.chargeStop()
    resetPlayer(s)
    clearInput()
    s.player.needRelease = true // la tecla con la que se eligió la opción no cuenta como salto
    go('playing')
  }
  const pause = () => {
    const s = stateRef.current
    s.paused = true
    sfx.chargeStop()
    clearInput()
    go('paused')
  }
  const resume = () => {
    const s = stateRef.current
    s.paused = false
    clearInput()
    s.player.needRelease = true
    go('playing')
  }
  const toMenu = () => {
    const s = stateRef.current
    s.started = false
    s.won = false
    s.fly = false
    s.paused = false
    s.message = null
    s.stats = { jumps: 0, falls: 0, time: 0 }
    sfx.chargeStop()
    resetPlayer(s)
    clearInput()
    go('menu')
  }
  const openSettings = () => {
    settingsFrom.current = screenRef.current
    go('settings')
  }
  const closeSettings = () => go(settingsFrom.current)

  // ---------- Teclado (solo durante la partida; los menús llevan el suyo) ----------
  const actions = useRef(null)
  actions.current = { newGame, pause, toMenu, toggleMute }
  useEffect(() => {
    const s = stateRef.current
    const handle = (e, down) => {
      const k = e.code
      const inp = inputRef.current
      // el navegador solo permite sonido tras una pulsación del jugador
      if (down) music.start()
      if (k === 'KeyM') {
        if (down && !e.repeat) actions.current.toggleMute()
        e.preventDefault()
        return
      }
      if (screenRef.current !== 'playing') return
      if (k === 'Escape') {
        if (down && !e.repeat) s.won ? actions.current.toMenu() : actions.current.pause()
        e.preventDefault()
        return
      }
      if (k === 'F2') {
        if (down && !e.repeat && s.started && !s.won) {
          s.fly = !s.fly
          sfx.fly(s.fly)
          sfx.chargeStop()
          if (!s.fly) s.player.needRelease = true
        }
        e.preventDefault()
        return
      }
      // arriba / abajo para el modo vuelo (arriba también sigue cargando el salto)
      if (k === 'ArrowUp' || k === 'KeyW') inp.up = down
      if (k === 'ArrowDown' || k === 'KeyS') {
        inp.down = down
        e.preventDefault()
        return
      }
      if (k === 'Space' || k === 'ArrowUp' || k === 'KeyW') inp.jump = down
      else if (k === 'ArrowLeft' || k === 'KeyA') inp.left = down
      else if (k === 'ArrowRight' || k === 'KeyD') inp.right = down
      else if (k === 'KeyR' && down) actions.current.newGame()
      else if (k === 'KeyC' && down) debugRef.current = !debugRef.current
      else return
      e.preventDefault()
    }
    const kd = (e) => handle(e, true)
    const ku = (e) => handle(e, false)
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    window.addEventListener('blur', clearInput)
    const click = () => music.start()
    window.addEventListener('pointerdown', click)
    return () => {
      music.stop()
      window.removeEventListener('pointerdown', click)
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
      window.removeEventListener('blur', clearInput)
    }
  }, [])

  // ---------- Bucle de juego ----------
  useEffect(() => {
    let raf = 0
    let alive = true
    let bg, sheet
    const ctx = canvasRef.current.getContext('2d')
    ctx.imageSmoothingEnabled = false

    Promise.all([loadImage(level1.background), loadImage(SPRITE.src)]).then(([a, b]) => {
      if (!alive) return
      bg = a
      sheet = b
      setHud((h) => ({ ...h, loaded: true }))
      let last = performance.now()
      let acc = 0
      let hudT = 0
      const frame = (now) => {
        if (!alive) return
        const s = stateRef.current
        acc += Math.min(0.1, (now - last) / 1000)
        last = now
        while (acc >= DT) {
          step(s, inputRef.current, DT)
          acc -= DT
        }
        playEvents(s)
        draw(ctx, s, bg, sheet, debugRef.current)
        hudT += 1
        if (hudT % 6 === 0) {
          setHud({
            loaded: true,
            started: s.started,
            won: s.won,
            jumps: s.stats.jumps,
            falls: s.stats.falls,
            time: s.stats.time,
            fly: s.fly,
          })
        }
        raf = requestAnimationFrame(frame)
      }
      raf = requestAnimationFrame(frame)
    })
    return () => {
      alive = false
      cancelAnimationFrame(raf)
    }
  }, [])

  const playing = screen === 'playing'

  return (
    <div
      className="relative overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10"
      style={{ width: `min(100vw, calc(100vh * ${W / H}))`, aspectRatio: `${W} / ${H}` }}
    >
      <canvas ref={canvasRef} width={W} height={H} className="block h-full w-full" />

      {/* HUD */}
      {hud.started && (
        <div className={`pointer-events-none absolute left-0 right-0 top-0 flex items-start justify-between p-[1.5%] font-pixel ${TEXT} text-amber-100`}>
          <div className="rounded bg-black/45 px-3 py-2 leading-relaxed backdrop-blur-sm">
            <div className="text-amber-400">REPARTIDOR</div>
            <div>Saltos: {hud.jumps}</div>
            <div>Caídas: {hud.falls}</div>
            <div>Tiempo: {formatTime(hud.time)}</div>
          </div>
        </div>
      )}

      {playing && !hud.won && (
        <div className="absolute right-[1.5%] top-[1.5%] flex gap-2">
          <HudButton title="Silenciar (M)" onClick={toggleMute}>{settings.muted ? 'SONIDO: NO' : 'SONIDO: SÍ'}</HudButton>
          <HudButton title="Pausa (ESC)" onClick={pause}>❚❚ PAUSA</HudButton>
        </div>
      )}

      {playing && hud.fly && (
        <div className={`pointer-events-none absolute left-1/2 top-[1.5%] -translate-x-1/2 animate-pulse whitespace-nowrap rounded bg-sky-900/60 px-3 py-2 font-pixel ${TEXT} text-sky-100`}>
          MODO VUELO · flechas para moverte · F2 para salir
        </div>
      )}

      {playing && settings.showHelp && !hud.won && (
        <div className="pointer-events-none absolute bottom-[1.5%] right-[1.5%] rounded bg-black/45 px-3 py-2 font-pixel text-[clamp(6px,0.75vw,10px)] leading-relaxed text-white/80">
          ◀ ▶ mover · mantén ESPACIO para cargar · suelta para saltar · R reiniciar · ESC pausa · M sonido · C colisiones · F2 volar
        </div>
      )}

      {/* Menú de inicio */}
      {screen === 'menu' && hud.loaded && (
        <Menu
          key="menu"
          title={<h1 className="text-[clamp(16px,3.6vw,46px)] text-amber-400 drop-shadow-[0_4px_0_#7c2d12]">REPARTIDOR</h1>}
          subtitle={
            <p className={`max-w-[70%] text-center ${TEXT} leading-loose text-white/90`}>
              Sube hasta arriba y entrega el paquete.
              <br />
              Mantén <Key>ESPACIO</Key> para cargar el salto: cuanto más tiempo, más alto.
              <br />
              Elige la dirección con <Key>◀</Key> <Key>▶</Key> antes de soltar.
            </p>
          }
          items={[
            { type: 'button', label: 'JUGAR', onSelect: newGame },
            { type: 'button', label: 'AJUSTES', onSelect: openSettings },
          ]}
          footer={<Hint>↑ ↓ elegir · ENTER aceptar</Hint>}
        />
      )}

      {/* Menú de pausa */}
      {screen === 'paused' && (
        <Menu
          key="paused"
          title={<h2 className="text-[clamp(14px,2.8vw,34px)] text-amber-400 drop-shadow-[0_4px_0_#7c2d12]">PAUSA</h2>}
          items={[
            { type: 'button', label: 'CONTINUAR', onSelect: resume },
            { type: 'button', label: 'REINICIAR', onSelect: newGame },
            { type: 'button', label: 'AJUSTES', onSelect: openSettings },
            { type: 'button', label: 'MENÚ PRINCIPAL', onSelect: toMenu },
          ]}
          onBack={resume}
          footer={<Hint>↑ ↓ elegir · ENTER aceptar · ESC continuar</Hint>}
        />
      )}

      {/* Ajustes */}
      {screen === 'settings' && (
        <Menu
          key="settings"
          title={<h2 className="text-[clamp(14px,2.8vw,34px)] text-amber-400 drop-shadow-[0_4px_0_#7c2d12]">AJUSTES</h2>}
          items={[
            { type: 'slider', label: 'MÚSICA', value: settings.music, min: 0, max: 100, step: 10, onChange: (v) => set('music', v) },
            { type: 'slider', label: 'EFECTOS', value: settings.sfx, min: 0, max: 100, step: 10, onChange: (v) => set('sfx', v) },
            { type: 'toggle', label: 'SONIDO', value: !settings.muted, onChange: (v) => set('muted', !v) },
            { type: 'toggle', label: 'AYUDA EN PANTALLA', value: settings.showHelp, onChange: (v) => set('showHelp', v) },
            { type: 'toggle', label: 'PANTALLA COMPLETA', value: fullscreen, onChange: setFull },
            { type: 'button', label: 'VOLVER', onSelect: closeSettings },
          ]}
          onBack={closeSettings}
          footer={
            <>
              <Hint>↑ ↓ elegir · ◀ ▶ cambiar · ESC volver</Hint>
              <p className="max-w-[78%] text-center text-[clamp(6px,0.75vw,10px)] leading-loose text-white/55">
                CONTROLES: ◀ ▶ mover · ESPACIO cargar y saltar · R reiniciar · ESC pausa · M sonido · C colisiones · F2 volar
              </p>
            </>
          }
        />
      )}

      {playing && hud.won && (
        <Overlay>
          <h2 className="text-[clamp(14px,2.8vw,34px)] text-emerald-400 drop-shadow-[0_4px_0_#064e3b]">¡PAQUETE ENTREGADO!</h2>
          <p className="text-[clamp(8px,1.2vw,15px)] leading-loose text-white/90">
            Tiempo {formatTime(hud.time)} · {hud.jumps} saltos · {hud.falls} caídas
          </p>
          <p className="animate-pulse text-[clamp(9px,1.2vw,16px)] text-white">Pulsa R para repetir · ESC para ir al menú</p>
        </Overlay>
      )}

      {!hud.loaded && <Overlay><p className="text-white">Cargando…</p></Overlay>}
    </div>
  )
}

function HudButton({ children, ...props }) {
  return (
    <button
      type="button"
      tabIndex={-1}
      onMouseDown={(e) => e.preventDefault()}
      className={`cursor-pointer rounded bg-black/45 px-3 py-2 font-pixel ${TEXT} text-amber-100 backdrop-blur-sm hover:bg-black/65`}
      {...props}
    >
      {children}
    </button>
  )
}

function Hint({ children }) {
  return <p className="text-[clamp(6px,0.8vw,11px)] text-white/60">{children}</p>
}

function Overlay({ children }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[3%] bg-[#120f24]/70 font-pixel backdrop-blur-[2px]">
      {children}
    </div>
  )
}

function Key({ children }) {
  return <span className="mx-1 rounded border-b-4 border-amber-700 bg-amber-200 px-2 py-0.5 text-[#3b1d0a]">{children}</span>
}

// Reproduce los sonidos que ha generado el motor en este fotograma
function playEvents(s) {
  for (const e of s.events) {
    if (e.type === 'charge') sfx.chargeStart()
    else if (e.type === 'jump') { sfx.chargeStop(); sfx.jump(e.power) }
    else if (e.type === 'land') sfx.land(e.fall)
    else if (e.type === 'bigFall') sfx.bigFall()
    else if (e.type === 'bump') sfx.bump()
    else if (e.type === 'head') sfx.head()
    else if (e.type === 'fallOut') sfx.fallOut()
  }
  s.events.length = 0
  if (!s.player.charging) sfx.chargeStop()
}

function formatTime(t) {
  const m = Math.floor(t / 60)
  const s = Math.floor(t % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

// ---------- Dibujo ----------
function draw(ctx, s, bg, sheet, debug) {
  const p = s.player
  ctx.clearRect(0, 0, W, H)
  ctx.drawImage(bg, 0, 0, W, H)

  drawGoal(ctx, s)

  // Sombra bajo el jugador
  if (p.onGround) {
    ctx.fillStyle = 'rgba(0,0,0,0.28)'
    ctx.beginPath()
    ctx.ellipse(p.x, p.y + 2, 28, 6, 0, 0, Math.PI * 2)
    ctx.fill()
  }

  // Sprite
  const { anim, frame } = pickFrame(p)
  const a = SPRITE.anims[anim]
  const sc = SPRITE.scale
  const squash = p.charging ? 1 - 0.14 * p.charge : 1
  const stretch = p.charging ? 1 + 0.08 * p.charge : 1
  ctx.save()
  ctx.translate(Math.round(p.x), Math.round(p.y))
  ctx.scale(p.facing * sc * stretch, sc * squash)
  ctx.drawImage(
    sheet,
    frame * SPRITE.cellW,
    a.row * SPRITE.cellH,
    SPRITE.cellW,
    SPRITE.cellH,
    -SPRITE.anchorX,
    -SPRITE.anchorY,
    SPRITE.cellW,
    SPRITE.cellH,
  )
  ctx.restore()

  // Barra de carga
  if (p.charging) {
    const bw = 70
    const bh = 10
    const bx = p.x - bw / 2
    const by = p.y - PLAYER_H - 34
    ctx.fillStyle = 'rgba(0,0,0,0.6)'
    ctx.fillRect(bx - 3, by - 3, bw + 6, bh + 6)
    const c = p.charge
    ctx.fillStyle = c < 0.5 ? '#facc15' : c < 0.85 ? '#fb923c' : '#ef4444'
    ctx.fillRect(bx, by, bw * c, bh)
    ctx.strokeStyle = '#fef3c7'
    ctx.lineWidth = 2
    ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2)
  }

  // Mensajes
  if (s.message) {
    ctx.save()
    ctx.globalAlpha = Math.min(1, s.message.t * 2)
    ctx.font = '28px "Press Start 2P", monospace'
    ctx.textAlign = 'center'
    ctx.lineWidth = 8
    ctx.strokeStyle = '#1e1033'
    const y = p.y - PLAYER_H - 50
    ctx.strokeText(s.message.text, p.x, y)
    ctx.fillStyle = '#fde68a'
    ctx.fillText(s.message.text, p.x, y)
    ctx.restore()
  }

  if (debug) {
    ctx.save()
    ctx.lineWidth = 2
    for (const r of s.level.solids) {
      ctx.strokeStyle = r.goal ? '#22c55e' : '#38bdf8'
      ctx.strokeRect(r.x, r.y, r.w, r.h)
    }
    ctx.strokeStyle = '#f43f5e'
    ctx.strokeRect(p.x - PLAYER_W / 2, p.y - PLAYER_H, PLAYER_W, PLAYER_H)
    ctx.fillStyle = '#fff'
    ctx.font = '14px monospace'
    ctx.fillText(`x ${p.x.toFixed(0)}  y ${p.y.toFixed(0)}  vx ${p.vx.toFixed(0)}  vy ${p.vy.toFixed(0)}`, 12, H - 14)
    ctx.restore()
  }
}

function drawGoal(ctx, s) {
  const g = s.level.goalMarker
  const bob = Math.sin(s.time * 4) * 6
  const y = g.y - 70 + bob
  ctx.save()
  ctx.fillStyle = '#22c55e'
  ctx.strokeStyle = '#052e16'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(g.x - 16, y)
  ctx.lineTo(g.x + 16, y)
  ctx.lineTo(g.x + 16, y + 18)
  ctx.lineTo(g.x + 28, y + 18)
  ctx.lineTo(g.x, y + 44)
  ctx.lineTo(g.x - 28, y + 18)
  ctx.lineTo(g.x - 16, y + 18)
  ctx.closePath()
  ctx.stroke()
  ctx.fill()
  ctx.font = '16px "Press Start 2P", monospace'
  ctx.textAlign = 'center'
  ctx.lineWidth = 6
  ctx.strokeStyle = '#052e16'
  ctx.strokeText('ENTREGA', g.x, y - 12)
  ctx.fillStyle = '#bbf7d0'
  ctx.fillText('ENTREGA', g.x, y - 12)
  ctx.restore()
}
