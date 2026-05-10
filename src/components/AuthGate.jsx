import { useState } from 'react'
import { isUnlocked, unlock } from '../lib/auth'
import styles from './AuthGate.module.css'

export function AuthGate({ children }) {
  const [unlocked, setUnlocked] = useState(isUnlocked)
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)
  const [shake, setShake] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    if (unlock(input)) {
      setUnlocked(true)
    } else {
      setError(true)
      setShake(true)
      setTimeout(() => setShake(false), 500)
      setInput('')
    }
  }

  if (unlocked) return children

  return (
    <div className={styles.page}>
      <div className={[styles.card, shake ? styles.shake : ''].join(' ')}>
        <div className={styles.logo}>
          <em>GlowCraft</em>
          <span className={styles.sub}>Admin</span>
        </div>
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="pw" className={styles.label}>Password</label>
            <input
              id="pw"
              type="password"
              autoComplete="current-password"
              autoFocus
              value={input}
              onChange={e => { setInput(e.target.value); setError(false) }}
              className={[styles.input, error ? styles.inputError : ''].join(' ')}
              placeholder="Enter admin password"
            />
            {error && <span className={styles.error}>Incorrect password</span>}
          </div>
          <button type="submit" className={styles.btn}>Unlock</button>
        </form>
      </div>
    </div>
  )
}
