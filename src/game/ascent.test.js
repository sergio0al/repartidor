import test from 'node:test'
import assert from 'node:assert/strict'
import { createState, step } from './engine.js'
import { level1 } from './level1.js'

function run(s, frames, input = {}) {
  for (let i = 0; i < frames; i++) step(s, input, 1 / 120)
}

test('la entrega queda al menos dos pantallas por encima del barrio', () => {
  const goals = level1.solids.filter(r => r.goal)
  assert.equal(goals.length, 1)
  assert.ok(goals[0].y < -2 * level1.height)
  assert.equal(level1.goalMarker.y, goals[0].y)
})

test('la cámara sigue al subir y al caer, también por encima de la tercera pantalla', () => {
  const s = createState(level1)
  s.started = true
  s.fly = true
  run(s, 1500, { up: true, left: true })
  assert.ok(s.player.y < level1.goalMarker.y)
  assert.equal(s.cameraY, level1.top)
  s.fly = false
  run(s, 100, { left: true })
  assert.ok(s.player.x >= 23)
  run(s, 600)
  assert.equal(s.cameraY, 0)
})
