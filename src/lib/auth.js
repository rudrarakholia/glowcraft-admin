const FLAG = 'glowcraft_admin_unlocked'

export function isUnlocked() {
  return localStorage.getItem(FLAG) === '1'
}

export function unlock(input) {
  if (input === import.meta.env.VITE_ADMIN_PASSWORD) {
    localStorage.setItem(FLAG, '1')
    return true
  }
  return false
}

export function lock() {
  localStorage.removeItem(FLAG)
}
