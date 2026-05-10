import { Modal } from './Modal'
import { Button } from './Button'
import styles from './ConfirmDialog.module.css'

export function ConfirmDialog({ open, onClose, onConfirm, title = 'Are you sure?', body, confirmLabel = 'Delete', loading = false }) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth={420}>
      {body && <p className={styles.body}>{body}</p>}
      <div className={styles.actions}>
        <Button variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm} disabled={loading}>
          {loading ? 'Deleting…' : confirmLabel}
        </Button>
      </div>
    </Modal>
  )
}
