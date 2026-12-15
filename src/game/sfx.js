// Efectos de sonido sintetizados (Web Audio). Comparten el contexto y el
// volumen general de music.js, así que la tecla M los silencia también.
import { music } from './music.js'

const ready = () => music.ctx && music.sfxBus

function noise(at, { freq, type = 'lowpass', q = 0.7, vol, attack = 0.003, decay, rate = 1 }) {
  const ctx = music.ctx
  const s = ctx.createBufferSource()
  s.buffer = music.noiseBuf
  s.playbackRate.value = rate
  const f = ctx.createBiquadFilter()
  f.type = type
  f.frequency.value = freq
  f.Q.value = q
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.linearRampToValueAtTime(vol, at + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay)
  s.connect(f)
  f.connect(g)
  g.connect(music.sfxBus)
  s.start(at, Math.random())
  s.stop(at + attack + decay + 0.05)
}

function tone(at, { type = 'sine', f0, f1, vol, attack = 0.005, decay }) {
  const ctx = music.ctx
  const o = ctx.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(f0, at)
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, at + attack + decay)
  const g = ctx.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.linearRampToValueAtTime(vol, at + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay)
  o.connect(g)
  g.connect(music.sfxBus)
  o.start(at)
  o.stop(at + attack + decay + 0.05)
}

let chargeOsc = null
let chargeGain = null

export const sfx = {
  // tono suave que sube mientras se carga el salto
  chargeStart() {
    if (!ready() || chargeOsc) return
    const ctx = music.ctx
    const t = ctx.currentTime
    chargeOsc = ctx.createOscillator()
    chargeOsc.type = 'triangle'
    chargeOsc.frequency.setValueAtTime(200, t)
    chargeOsc.frequency.linearRampToValueAtTime(560, t + 0.65)
    chargeGain = ctx.createGain()
    chargeGain.gain.setValueAtTime(0, t)
    chargeGain.gain.linearRampToValueAtTime(0.05, t + 0.06)
    chargeOsc.connect(chargeGain)
    chargeGain.connect(music.sfxBus)
    chargeOsc.start()
  },
  chargeStop() {
    if (!chargeOsc) return
    const t = music.ctx.currentTime
    chargeGain.gain.setTargetAtTime(0, t, 0.02)
    chargeOsc.stop(t + 0.1)
    chargeOsc = null
  },

  // salto: soplido + "boing" suave, más agudo cuanto más carga
  jump(power = 0) {
    if (!ready()) return
    const t = music.ctx.currentTime
    noise(t, { freq: 1100 + power * 1600, type: 'bandpass', q: 0.9, vol: 0.22, decay: 0.16 + power * 0.14 })
    tone(t, { type: 'square', f0: 240 + power * 180, f1: 480 + power * 320, vol: 0.035, decay: 0.1 })
    tone(t, { f0: 330 + power * 200, f1: 660 + power * 300, vol: 0.06, decay: 0.12 })
  },

  // aterrizaje normal: golpe sordo de zapatillas
  land(fall = 0) {
    if (!ready()) return
    const k = Math.min(1, fall / 400)
    const t = music.ctx.currentTime
    noise(t, { freq: 500, vol: 0.22 + k * 0.2, decay: 0.07 + k * 0.08 })
    tone(t, { f0: 120, f1: 55, vol: 0.12 + k * 0.12, decay: 0.1 })
  },

  // caída grande: golpe fuerte, caja de cartón y quejido
  bigFall() {
    if (!ready()) return
    const t = music.ctx.currentTime
    tone(t, { f0: 95, f1: 35, vol: 0.5, decay: 0.4 })
    noise(t, { freq: 420, vol: 0.45, decay: 0.3 })
    noise(t + 0.1, { freq: 1500, type: 'bandpass', q: 2, vol: 0.18, decay: 0.08 })
    tone(t + 0.25, { type: 'triangle', f0: 620, f1: 300, vol: 0.05, decay: 0.35 })
  },

  // choque contra una pared
  bump() {
    if (!ready()) return
    const t = music.ctx.currentTime
    tone(t, { f0: 160, f1: 70, vol: 0.3, decay: 0.12 })
    noise(t, { freq: 700, vol: 0.2, decay: 0.06 })
  },

  // cabezazo contra un techo
  head() {
    if (!ready()) return
    const t = music.ctx.currentTime
    tone(t, { type: 'triangle', f0: 520, f1: 260, vol: 0.08, decay: 0.12 })
    noise(t, { freq: 900, vol: 0.15, decay: 0.05 })
  },

  // caer fuera de la pantalla: silbido descendente
  fallOut() {
    if (!ready()) return
    const t = music.ctx.currentTime
    tone(t, { type: 'triangle', f0: 900, f1: 120, vol: 0.08, decay: 0.8 })
    noise(t, { freq: 600, type: 'bandpass', vol: 0.12, attack: 0.2, decay: 0.6 })
  },

  // menús: mover la selección, aceptar y volver
  move() {
    if (!ready()) return
    tone(music.ctx.currentTime, { type: 'square', f0: 660, vol: 0.025, decay: 0.04 })
  },
  select() {
    if (!ready()) return
    const t = music.ctx.currentTime
    tone(t, { type: 'triangle', f0: 523, vol: 0.06, decay: 0.08 })
    tone(t + 0.06, { type: 'triangle', f0: 784, vol: 0.06, decay: 0.12 })
  },
  back() {
    if (!ready()) return
    const t = music.ctx.currentTime
    tone(t, { type: 'triangle', f0: 523, vol: 0.05, decay: 0.08 })
    tone(t + 0.06, { type: 'triangle', f0: 392, vol: 0.05, decay: 0.12 })
  },

  // activar / desactivar el modo vuelo
  fly(on) {
    if (!ready()) return
    const t = music.ctx.currentTime
    const notes = on ? [523, 659, 784] : [784, 659, 523]
    notes.forEach((f, i) => tone(t + i * 0.07, { type: 'triangle', f0: f, vol: 0.07, decay: 0.15 }))
  },
}
