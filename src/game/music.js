// Música cozy lo-fi generada con Web Audio (sin archivos de audio).
// Acordes cálidos de piano eléctrico, bajo suave, batería tranquila,
// melodía escasa y crujido de vinilo, con un eco ligero.

const BPM = 72
const BEAT = 60 / BPM

// Progresión: Fmaj7 · Em7 · Dm7 · Cmaj7 · Fmaj7 · Em7 · Dm7 · G7sus
const PROG = [
  [53, 57, 60, 64],
  [52, 55, 59, 62],
  [50, 53, 57, 60],
  [48, 52, 55, 59],
  [53, 57, 60, 64],
  [52, 55, 59, 62],
  [50, 53, 57, 60],
  [55, 60, 62, 65],
]
const SCALE = [64, 67, 69, 71, 72, 74, 76, 79] // pentatónica de do, registro medio

const midi = (n) => 440 * Math.pow(2, (n - 69) / 12)

class CozyMusic {
  constructor() {
    this.ctx = null
    this.playing = false
    this.muted = false
    this.volume = 0.5
    this.sfxVolume = 0.8
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume()
      return
    }
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    const ctx = (this.ctx = new AC())

    // master: silencia música y efectos a la vez (tecla M)
    this.master = ctx.createGain()
    this.master.gain.value = this.muted ? 0 : 1
    this.master.connect(ctx.destination)
    this.out = ctx.createGain()
    this.out.gain.value = this.volume
    this.out.connect(this.master)
    // bus de efectos de sonido (ver sfx.js)
    this.sfxBus = ctx.createGain()
    this.sfxBus.gain.value = this.sfxVolume
    this.sfxBus.connect(this.master)

    // filtro cálido general (suena "a cinta")
    this.warm = ctx.createBiquadFilter()
    this.warm.type = 'lowpass'
    this.warm.frequency.value = 2400
    this.warm.connect(this.out)

    // eco suave
    const delay = ctx.createDelay(1)
    delay.delayTime.value = BEAT * 0.75
    const fb = ctx.createGain()
    fb.gain.value = 0.28
    const dlp = ctx.createBiquadFilter()
    dlp.type = 'lowpass'
    dlp.frequency.value = 1800
    delay.connect(dlp)
    dlp.connect(fb)
    fb.connect(delay)
    dlp.connect(this.out)
    this.echo = ctx.createGain()
    this.echo.gain.value = 0.35
    this.echo.connect(delay)

    // trémolo lento sobre el piano (vibrato de cinta)
    this.keys = ctx.createGain()
    this.keys.connect(this.warm)
    this.keys.connect(this.echo)
    const lfo = ctx.createOscillator()
    lfo.frequency.value = 0.18
    const lfoG = ctx.createGain()
    lfoG.gain.value = 0.08
    lfo.connect(lfoG)
    lfoG.connect(this.keys.gain)
    lfo.start()

    this.noiseBuf = this.makeNoise()
  }

  makeNoise() {
    const ctx = this.ctx
    const len = ctx.sampleRate * 2
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1
    return buf
  }

  start() {
    this.init()
    if (!this.ctx || this.playing) return
    this.playing = true
    this.startCrackle()
    this.bar = 0
    this.next = this.ctx.currentTime + 0.15
    const schedule = () => {
      if (!this.playing) return
      while (this.next < this.ctx.currentTime + 1.5) {
        this.scheduleBar(this.next, this.bar)
        this.bar++
        this.next += BEAT * 4
      }
      this.timer = setTimeout(schedule, 250)
    }
    schedule()
  }

  stop() {
    this.playing = false
    clearTimeout(this.timer)
    if (this.crackle) {
      try { this.crackle.stop() } catch { /* ya parado */ }
      this.crackle = null
    }
  }

  toggleMute() {
    return this.setMuted(!this.muted)
  }

  setMuted(muted) {
    this.muted = muted
    if (this.ctx) this.master.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.05)
    return muted
  }

  // volumen de la música (0..1)
  setVolume(v) {
    this.volume = v
    if (this.ctx) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05)
  }

  // volumen de los efectos (0..1)
  setSfxVolume(v) {
    this.sfxVolume = v
    if (this.ctx) this.sfxBus.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05)
  }

  scheduleBar(t, bar) {
    const chord = PROG[bar % PROG.length]
    const swing = BEAT * 0.08

    // acordes de piano eléctrico: uno largo y uno corto a contratiempo
    chord.forEach((n, i) => {
      this.epiano(n, t + i * 0.025, BEAT * 2.6, 0.045)
      this.epiano(n, t + BEAT * 2.5 + swing + i * 0.02, BEAT * 1.3, 0.03)
    })

    // bajo
    this.bass(chord[0] - 12, t, BEAT * 1.6)
    this.bass(chord[0] - 12, t + BEAT * 2.5 + swing, BEAT * 0.9)
    this.bass(chord[2] - 12, t + BEAT * 3.5 + swing, BEAT * 0.4)

    // melodía escasa
    for (let b = 0; b < 8; b++) {
      if (Math.random() < 0.28) {
        const n = SCALE[Math.floor(Math.random() * SCALE.length)]
        this.epiano(n + 12, t + b * BEAT * 0.5 + (b % 2 ? swing : 0), BEAT * 0.9, 0.035)
      }
    }

    // batería suave (entra a partir del segundo compás)
    if (bar >= 1) {
      for (let b = 0; b < 4; b++) {
        const at = t + b * BEAT
        if (b === 0 || (b === 2 && Math.random() < 0.6)) this.kick(at)
        if (b === 1 || b === 3) this.snare(at)
        this.hat(at + BEAT * 0.5 + swing, 0.025)
        if (Math.random() < 0.5) this.hat(at, 0.015)
      }
    }
  }

  epiano(n, at, dur, vol) {
    const ctx = this.ctx
    const f = midi(n)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.linearRampToValueAtTime(vol, at + 0.012)
    g.gain.exponentialRampToValueAtTime(vol * 0.35, at + 0.35)
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    g.connect(this.keys)
    const o1 = ctx.createOscillator()
    o1.type = 'sine'
    o1.frequency.value = f
    o1.detune.value = (Math.random() - 0.5) * 10
    const o2 = ctx.createOscillator() // brillo tipo campana
    o2.type = 'sine'
    o2.frequency.value = f * 2.0
    const g2 = ctx.createGain()
    g2.gain.setValueAtTime(0.3, at)
    g2.gain.exponentialRampToValueAtTime(0.01, at + 0.4)
    o1.connect(g)
    o2.connect(g2)
    g2.connect(g)
    o1.start(at)
    o2.start(at)
    o1.stop(at + dur + 0.05)
    o2.stop(at + dur + 0.05)
  }

  bass(n, at, dur) {
    const ctx = this.ctx
    const o = ctx.createOscillator()
    o.type = 'triangle'
    o.frequency.value = midi(n)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 320
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.linearRampToValueAtTime(0.16, at + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    o.connect(lp)
    lp.connect(g)
    g.connect(this.warm)
    o.start(at)
    o.stop(at + dur + 0.05)
  }

  kick(at) {
    const ctx = this.ctx
    const o = ctx.createOscillator()
    o.frequency.setValueAtTime(110, at)
    o.frequency.exponentialRampToValueAtTime(42, at + 0.18)
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.22, at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.28)
    o.connect(g)
    g.connect(this.warm)
    o.start(at)
    o.stop(at + 0.3)
  }

  noiseHit(at, { freq, type, q = 0.8, vol, decay }) {
    const ctx = this.ctx
    const s = ctx.createBufferSource()
    s.buffer = this.noiseBuf
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    const g = ctx.createGain()
    g.gain.setValueAtTime(vol, at)
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay)
    s.connect(f)
    f.connect(g)
    g.connect(this.warm)
    s.start(at, Math.random())
    s.stop(at + decay + 0.02)
  }

  snare(at) {
    this.noiseHit(at, { freq: 1600, type: 'bandpass', q: 0.7, vol: 0.09, decay: 0.16 })
  }

  hat(at, vol) {
    this.noiseHit(at, { freq: 7000, type: 'highpass', vol, decay: 0.04 })
  }

  startCrackle() {
    const ctx = this.ctx
    const len = ctx.sampleRate * 3
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) {
      d[i] = Math.random() < 0.0007 ? (Math.random() * 2 - 1) * 0.5 : (Math.random() * 2 - 1) * 0.006
    }
    const s = ctx.createBufferSource()
    s.buffer = buf
    s.loop = true
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 3500
    const g = ctx.createGain()
    g.gain.value = 0.35
    s.connect(lp)
    lp.connect(g)
    g.connect(this.out)
    s.start()
    this.crackle = s
  }
}

export const music = new CozyMusic()
