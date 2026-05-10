import { useState } from 'react'
import { Modal } from '../../components/ui/Modal'
import { Button } from '../../components/ui/Button'
import { Select } from '../../components/ui/Select'
import { rpcAdjustStock } from '../../lib/stock'
import { useToast } from '../../components/ui/Toast'
import styles from './StockAdjustModal.module.css'

export function StockAdjustModal({ open, onClose, soap, onAdjusted }) {
  const { addToast } = useToast()
  const [delta, setDelta] = useState(1)
  const [reason, setReason] = useState('restock')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!delta || delta === 0) return
    setLoading(true)
    try {
      await rpcAdjustStock(soap.id, Number(delta), reason)
      addToast(`Stock updated — ${delta > 0 ? '+' : ''}${delta} bars`, 'success')
      onAdjusted?.()
      onClose()
    } catch {
      addToast('Failed to adjust stock.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Adjust Stock" maxWidth={380}>
      <form onSubmit={handleSubmit} className={styles.form}>
        <p className={styles.soap}>{soap?.name}</p>
        <p className={styles.current}>Current stock: <strong>{soap?.stock ?? 0} bars</strong></p>

        <div className={styles.field}>
          <label className={styles.label}>Change (use negative to reduce)</label>
          <input
            type="number"
            value={delta}
            onChange={e => setDelta(e.target.value)}
            className={styles.input}
            placeholder="+20"
            required
          />
        </div>

        <Select label="Reason" value={reason} onChange={e => setReason(e.target.value)}>
          <option value="restock">Restock — made more</option>
          <option value="correction">Stock correction</option>
          <option value="breakage">Breakage / damaged</option>
          <option value="other">Other</option>
        </Select>

        <div className={styles.actions}>
          <Button type="button" variant="ghost" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button type="submit" disabled={loading}>{loading ? 'Saving…' : 'Save'}</Button>
        </div>
      </form>
    </Modal>
  )
}
