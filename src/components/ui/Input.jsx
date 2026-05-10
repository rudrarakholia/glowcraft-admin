import styles from './Input.module.css'

export function Input({ label, id, error, className = '', ...props }) {
  return (
    <div className={[styles.wrapper, className].join(' ')}>
      {label && <label className={styles.label} htmlFor={id}>{label}</label>}
      <input id={id} className={[styles.input, error ? styles.hasError : ''].join(' ')} {...props} />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  )
}
