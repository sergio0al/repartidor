// Ajustes del jugador, guardados en el navegador (localStorage).
const KEY = 'repartidor.ajustes'

export const DEFAULT_SETTINGS = {
  music: 50, // volumen de la música, 0..100
  sfx: 80, // volumen de los efectos, 0..100
  muted: false, // silencio total (tecla M)
  showHelp: true, // barra de controles abajo a la derecha
}

export function loadSettings() {
  try {
    return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }
  } catch {
    return { ...DEFAULT_SETTINGS }
  }
}

export function saveSettings(s) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* sin almacenamiento: los ajustes duran solo esta sesión */
  }
}
