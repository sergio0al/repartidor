import { useEffect, useRef, useState } from 'react'
import { sfx } from './sfx.js'

// Menú genérico con teclado y ratón.
// items: { type: 'button', label, onSelect }
//        { type: 'slider', label, value, min, max, step, onChange }
//        { type: 'toggle', label, value, onChange }
// ↑ ↓ eligen, ← → cambian deslizadores e interruptores, ENTER / ESPACIO aceptan, ESC vuelve.
export function Menu({ title, subtitle, items, onBack, footer }) {
  const [focus, setFocus] = useState(0)
  const live = useRef(null)
  live.current = { items, focus, onBack }

  useEffect(() => {
    const onKey = (e) => {
      const { items, focus, onBack } = live.current
      const it = items[focus]
      const k = e.code
      if (k === 'ArrowUp' || k === 'KeyW') {
        setFocus((focus - 1 + items.length) % items.length)
        sfx.move()
      } else if (k === 'ArrowDown' || k === 'KeyS') {
        setFocus((focus + 1) % items.length)
        sfx.move()
      } else if (k === 'ArrowLeft' || k === 'KeyA') adjust(it, -1)
      else if (k === 'ArrowRight' || k === 'KeyD') adjust(it, 1)
      else if (k === 'Enter' || k === 'Space' || k === 'NumpadEnter') {
        if (!e.repeat) activate(it)
      } else if (k === 'Escape') {
        if (!e.repeat && onBack) {
          sfx.back()
          onBack()
        }
      } else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-[2.5%] bg-[#120f24]/75 font-pixel backdrop-blur-[2px]">
      {title}
      {subtitle}
      <div className="flex w-[min(78%,620px)] flex-col gap-[clamp(4px,0.7vw,10px)]">
        {items.map((it, i) => (
          <Row key={it.label} it={it} active={i === focus} onHover={() => setFocus(i)} />
        ))}
      </div>
      {footer}
    </div>
  )
}

function adjust(it, dir) {
  if (it.type === 'slider') {
    const v = Math.max(it.min, Math.min(it.max, it.value + dir * it.step))
    if (v !== it.value) {
      it.onChange(v)
      sfx.move()
    }
  } else if (it.type === 'toggle') {
    it.onChange(!it.value)
    sfx.move()
  }
}

function activate(it) {
  if (it.type === 'toggle') return adjust(it, 1)
  if (it.type === 'slider') return
  sfx.select()
  it.onSelect()
}

// Los botones no cogen el foco del navegador: así ESPACIO no los "pulsa" dos veces.
const noFocus = { tabIndex: -1, onMouseDown: (e) => e.preventDefault() }

function Row({ it, active, onHover }) {
  const base =
    'flex w-full items-center justify-between gap-4 rounded px-[clamp(8px,1.2vw,18px)] py-[clamp(6px,0.9vw,12px)] text-[clamp(8px,1.15vw,15px)] transition-colors'
  const look = active
    ? 'bg-amber-400 text-[#3b1d0a] shadow-[0_4px_0_#92400e]'
    : 'bg-black/45 text-amber-100 shadow-[0_4px_0_rgba(0,0,0,0.35)]'
  const marker = <span className={active ? 'opacity-100' : 'opacity-0'}>▶</span>

  if (it.type === 'slider') {
    const steps = Math.round((it.max - it.min) / it.step)
    const filled = Math.round((it.value - it.min) / it.step)
    return (
      <div className={`${base} ${look} cursor-default`} onMouseEnter={onHover}>
        <span className="flex items-center gap-3">{marker}{it.label}</span>
        <span className="flex items-center gap-2">
          <button type="button" {...noFocus} className="cursor-pointer px-1" onClick={() => adjust(it, -1)}>◀</button>
          <span className="flex gap-[2px]">
            {Array.from({ length: steps }, (_, j) => (
              <button
                key={j}
                type="button"
                {...noFocus}
                aria-label={`${it.min + (j + 1) * it.step}`}
                onClick={() => {
                  it.onChange(it.min + (j + 1) * it.step === it.value ? it.min + j * it.step : it.min + (j + 1) * it.step)
                  sfx.move()
                }}
                className={`h-[clamp(8px,1.1vw,14px)] w-[clamp(5px,0.7vw,9px)] cursor-pointer ${
                  j < filled ? (active ? 'bg-[#3b1d0a]' : 'bg-amber-400') : active ? 'bg-[#3b1d0a]/25' : 'bg-white/15'
                }`}
              />
            ))}
          </span>
          <button type="button" {...noFocus} className="cursor-pointer px-1" onClick={() => adjust(it, 1)}>▶</button>
          <span className="w-[4ch] text-right">{it.value}</span>
        </span>
      </div>
    )
  }

  if (it.type === 'toggle') {
    return (
      <button type="button" {...noFocus} className={`${base} ${look} cursor-pointer`} onMouseEnter={onHover} onClick={() => adjust(it, 1)}>
        <span className="flex items-center gap-3">{marker}{it.label}</span>
        <span className={it.value ? '' : 'opacity-60'}>{it.value ? 'SÍ' : 'NO'}</span>
      </button>
    )
  }

  return (
    <button type="button" {...noFocus} className={`${base} ${look} cursor-pointer justify-center`} onMouseEnter={onHover} onClick={() => activate(it)}>
      <span className="flex items-center gap-3">{marker}{it.label}<span className="opacity-0">▶</span></span>
    </button>
  )
}
