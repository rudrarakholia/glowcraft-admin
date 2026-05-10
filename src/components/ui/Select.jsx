import styles from './Select.module.css'

export function Select({ label, id, error, children, className = '', ...props }) {
  return (
    <div className={[styles.wrapper, className].join(' ')}>
      {label && <label className={styles.label} htmlFor={id}>{label}</label>}
      <div className={styles.selectWrap}>
        <select id={id} className={[styles.select, error ? styles.hasError : ''].join(' ')} {...props}>
          {children}
        </select>
        <span className={styles.arrow}>▾</span>
      </div>
      {error && <span className={styles.error}>{error}</span>}
    </div>
  )
}
