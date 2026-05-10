import styles from './Eyebrow.module.css'

export function Eyebrow({ children, className = '' }) {
  return <span className={[styles.eyebrow, className].join(' ')}>{children}</span>
}
