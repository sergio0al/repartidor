// Motor estilo Jump King: mantén ESPACIO para cargar, suelta para saltar.
// Cuanto más tiempo mantienes, más alto saltas. En el aire no hay control.

export const PHYS = {
  gravity: 2400, // px/s²
  maxFall: 1400, // velocidad máxima de caída
  walkSpeed: 230,
  chargeTime: 0.65, // segundos hasta la carga completa (salta solo al llegar)
  jumpMin: 430, // impulso con un toque
  jumpMax: 1350, // impulso con carga completa (~380 px de altura)
  jumpVx: 360, // velocidad horizontal al saltar con flecha
  wallBounce: 0.55, // rebote al chocar con una pared en el aire
  bigFall: 430, // caída (px) a partir de la cual se queda derribado
  downTime: 1.0, // segundos en el suelo tras una caída grande
  bumpTime: 0.36, // duración de la animación de choque
  landTime: 0.1,
  flySpeed: 520, // modo vuelo (F2)
}

export const PLAYER_W = 46
export const PLAYER_H = 96

export function createState(level) {
  return {
    level,
    time: 0,
    started: false,
    won: false,
    paused: false, // menú de pausa abierto
    message: null, // { text, t }
    stats: { jumps: 0, falls: 0, time: 0 },
    events: [], // sonidos pendientes: jump, charge, land, bigFall, bump, head, fallOut
    fly: false,
    player: makePlayer(level.spawn),
  }
}

function makePlayer(spawn) {
  return {
    x: spawn.x,
    y: spawn.y, // y = pies
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: true,
    charging: false,
    charge: 0,
    needRelease: false,
    peakY: spawn.y,
    bump: 0,
    land: 0,
    down: 0,
    runT: 0,
  }
}

export function resetPlayer(s) {
  s.player = makePlayer(s.level.spawn)
}

function overlaps(p, r) {
  const l = p.x - PLAYER_W / 2
  const t = p.y - PLAYER_H
  return l < r.x + r.w && l + PLAYER_W > r.x && t < r.y + r.h && p.y > r.y
}

function solidsWithBounds(level) {
  // Paredes invisibles en los bordes de la pantalla
  return [
    ...level.solids,
    { x: -100, y: -3000, w: 100, h: 6000, wall: true },
    { x: level.width, y: -3000, w: 100, h: 6000, wall: true },
  ]
}

function jump(s, input) {
  const p = s.player
  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0)
  if (dir) p.facing = dir
  p.vy = -(PHYS.jumpMin + (PHYS.jumpMax - PHYS.jumpMin) * p.charge)
  p.vx = dir * PHYS.jumpVx
  p.charging = false
  p.charge = 0
  p.onGround = false
  p.peakY = p.y
  s.stats.jumps++
  s.events.push({ type: 'jump', power: (-p.vy - PHYS.jumpMin) / (PHYS.jumpMax - PHYS.jumpMin) })
}

// Modo vuelo: movimiento libre en las 4 direcciones, sin gravedad ni colisiones
function fly(s, input, dt) {
  const p = s.player
  const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0)
  const dy = (input.down ? 1 : 0) - (input.up || input.jump ? 1 : 0)
  if (dx) p.facing = dx
  p.x = Math.max(PLAYER_W / 2, Math.min(s.level.width - PLAYER_W / 2, p.x + dx * PHYS.flySpeed * dt))
  p.y = Math.max(PLAYER_H, Math.min(s.level.height, p.y + dy * PHYS.flySpeed * dt))
  p.vx = 0
  p.vy = 0
  p.onGround = false
  p.charging = false
  p.charge = 0
  p.down = 0
  p.bump = 0
  p.peakY = p.y // al dejar de volar no cuenta como caída desde arriba
}

export function step(s, input, dt) {
  s.time += dt
  if (s.message) {
    s.message.t -= dt
    if (s.message.t <= 0) s.message = null
  }
  if (!s.started || s.won || s.paused) return
  s.stats.time += dt

  const p = s.player
  if (s.fly) return fly(s, input, dt)
  const solids = solidsWithBounds(s.level)
  if (!input.jump) p.needRelease = false
  p.bump = Math.max(0, p.bump - dt)
  p.land = Math.max(0, p.land - dt)

  // ---------- Control en el suelo ----------
  if (p.onGround) {
    if (p.down > 0) {
      p.down -= dt
      p.vx = 0
      p.charging = false
      p.charge = 0
      if (input.jump) p.needRelease = true
    } else if (input.jump && !p.needRelease) {
      if (!p.charging) s.events.push({ type: 'charge' })
      p.charging = true
      p.vx = 0
      if (input.left && !input.right) p.facing = -1
      if (input.right && !input.left) p.facing = 1
      p.charge = Math.min(1, p.charge + dt / PHYS.chargeTime)
      if (p.charge >= 1) {
        jump(s, input)
        p.needRelease = true
      }
    } else if (p.charging) {
      jump(s, input)
    } else {
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0)
      p.vx = dir * PHYS.walkSpeed
      if (dir) p.facing = dir
      p.runT = dir ? p.runT + dt : 0
    }
  }

  // ---------- Gravedad ----------
  p.vy = Math.min(PHYS.maxFall, p.vy + PHYS.gravity * dt)

  // ---------- Movimiento horizontal ----------
  p.x += p.vx * dt
  for (const r of solids) {
    if (!overlaps(p, r)) continue
    if (p.vx > 0) p.x = r.x - PLAYER_W / 2 - 0.01
    else if (p.vx < 0) p.x = r.x + r.w + PLAYER_W / 2 + 0.01
    else {
      // empujado dentro: sacarlo hacia el lado más cercano
      const cx = r.x + r.w / 2
      p.x = p.x < cx ? r.x - PLAYER_W / 2 - 0.01 : r.x + r.w + PLAYER_W / 2 + 0.01
    }
    if (!p.onGround) {
      if (Math.abs(p.vx) > 40) s.events.push({ type: 'bump' })
      p.vx = -p.vx * PHYS.wallBounce
      p.facing = p.vx > 0 ? 1 : p.vx < 0 ? -1 : p.facing
      p.bump = PHYS.bumpTime
    } else {
      p.vx = 0
    }
  }

  // ---------- Movimiento vertical ----------
  const wasOnGround = p.onGround
  p.y += p.vy * dt
  p.onGround = false
  for (const r of solids) {
    if (!overlaps(p, r)) continue
    if (p.vy > 0) {
      p.y = r.y
      p.vy = 0
      p.onGround = true
      p.groundSolid = r
    } else if (p.vy < 0) {
      p.y = r.y + r.h + PLAYER_H + 0.01
      p.vy = 0 // cabezazo
      s.events.push({ type: 'head' })
    }
  }

  if (!p.onGround) {
    if (wasOnGround && p.vy >= 0) p.peakY = p.y // se cae de un borde
    p.peakY = Math.min(p.peakY, p.y)
    p.charging = false
    p.charge = 0
  } else if (!wasOnGround) {
    // Aterrizaje
    p.vx = 0
    p.bump = 0
    const fall = p.y - p.peakY
    if (fall > PHYS.bigFall) {
      p.down = PHYS.downTime
      s.stats.falls++
      s.events.push({ type: 'bigFall', fall })
      s.message = { text: '¡Ay!', t: 0.9 }
    } else {
      p.land = PHYS.landTime
      s.events.push({ type: 'land', fall })
    }
    if (p.groundSolid?.goal) {
      s.won = true
    }
  }

  // ---------- Caer fuera de la pantalla ----------
  if (p.y - PLAYER_H > s.level.height + 120) {
    s.stats.falls++
    s.events.push({ type: 'fallOut' })
    resetPlayer(s)
    s.message = { text: '¡Te has caído!', t: 1.6 }
  }
}

// Qué fotograma dibujar según el estado del jugador
export function pickFrame(p) {
  if (p.onGround && p.down > 0) {
    const t = 1 - p.down / 1.0
    return { anim: 'down', frame: Math.min(3, Math.floor(t * 8)) }
  }
  if (!p.onGround && p.bump > 0) {
    const t = 1 - p.bump / 0.36
    return { anim: 'crash', frame: Math.min(3, Math.floor(t * 4)) }
  }
  if (p.onGround) {
    if (p.charging) return { anim: 'jump', frame: 0 }
    if (p.land > 0) return { anim: 'jump', frame: 3 }
    if (Math.abs(p.vx) > 1) return { anim: 'run', frame: Math.floor(p.runT * 13) % 8 }
    return { anim: 'idle', frame: 0 }
  }
  if (p.vy < -550) return { anim: 'jump', frame: 1 }
  if (p.vy < 150) return { anim: 'jump', frame: 2 }
  if (p.vy < 800) return { anim: 'fall', frame: 0 }
  return { anim: 'fall', frame: 1 }
}
