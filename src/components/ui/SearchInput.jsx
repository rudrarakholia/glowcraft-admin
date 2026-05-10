import styles from './SearchInput.module.css'

export function SearchInput({ placeholder = 'Search…', className = '', ...props }) {
  return (
    <div className={[styles.wrap, className].join(' ')}>
      <svg className={styles.icon} viewBox="0 0 20 20" fill="none">
        <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
      <input type="search" placeholder={placeholder} className={styles.input} {...props} />
    </div>
  )
}
