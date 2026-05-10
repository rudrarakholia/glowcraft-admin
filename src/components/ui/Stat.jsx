import styles from './Stat.module.css'

export function Stat({ eyebrow, value, sub, className = '' }) {
  return (
    <div className={[styles.stat, className].join(' ')}>
      {eyebrow && <span className={styles.eyebrow}>{eyebrow}</span>}
      <span className={styles.value}>{value}</span>
      {sub && <span className={styles.sub}>{sub}</span>}
    </div>
  )
}
