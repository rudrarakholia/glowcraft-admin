import styles from './SectionTitle.module.css'

export function SectionTitle({ children, className = '' }) {
  return <h2 className={[styles.title, className].join(' ')}>{children}</h2>
}
