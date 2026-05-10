import styles from './Card.module.css'

export function Card({ glass = false, hover = false, children, className = '', ...props }) {
  return (
    <div
      className={[styles.card, glass ? styles.glass : '', hover ? styles.hover : '', className].join(' ')}
      {...props}
    >
      {children}
    </div>
  )
}
