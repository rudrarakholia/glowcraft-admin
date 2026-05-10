import styles from './Textarea.module.css'

export function Textarea({ label, id, error, className = '', rows = 4, ...props }) {
  return (
    <div className={[styles.wrapper, className].join(' ')}>
      {label && <label className={styles.label} htmlFor={id}>{label}</label>}
      <textarea id={id} rows={rows} className={[styles.textarea, error ? styles.hasError : ''].join(' ')} {...props} />
      {error && <span className={styles.error}>{error}</span>}
    </div>
  )
}
