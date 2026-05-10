import styles from './Tag.module.css'

export function Tag({ variant = 'gold', children, className = '' }) {
  return (
    <span className={[styles.tag, styles[variant], className].join(' ')}>
      {children}
    </span>
  )
}
