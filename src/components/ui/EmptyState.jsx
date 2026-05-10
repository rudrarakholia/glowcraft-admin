import styles from './EmptyState.module.css'
import { Button } from './Button'

export function EmptyState({ title, body, action, onAction }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.ring} aria-hidden="true" />
      <h3 className={styles.title}>{title}</h3>
      {body && <p className={styles.body}>{body}</p>}
      {action && onAction && (
        <Button variant="outline" onClick={onAction}>{action}</Button>
      )}
    </div>
  )
}
