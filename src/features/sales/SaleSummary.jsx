import { formatCurrency } from '../../lib/formatters'
import { Button } from '../../components/ui/Button'
import styles from './SaleSummary.module.css'

export function SaleSummary({ items, canSubmit, loading, onSubmit }) {
  const total = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
  const count = items.reduce((s, i) => s + i.quantity, 0)

  return (
    <div className={styles.wrap}>
      <div className={styles.inner}>
        <div className={styles.label}>Total</div>
        <div className={styles.amount}>{formatCurrency(total)}</div>
        {count > 0 && <div className={styles.sub}>{count} {count === 1 ? 'bar' : 'bars'} · {items.length} {items.length === 1 ? 'item' : 'items'}</div>}
      </div>
      <Button
        type="button"
        size="lg"
        onClick={onSubmit}
        disabled={!canSubmit || loading}
        className={styles.btn}
      >
        {loading ? 'Recording…' : 'Record Sale'}
      </Button>
    </div>
  )
}
