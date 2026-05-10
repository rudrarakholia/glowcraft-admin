import { getSoapImageUrl } from '../../lib/stock'
import { formatCurrency } from '../../lib/formatters'
import styles from './LineItemRow.module.css'

export function LineItemRow({ item, onUpdate, onRemove, stockError }) {
  const { soap, quantity, unitPrice } = item
  const lineTotal = quantity * unitPrice

  function setQty(v) {
    const n = Math.max(1, Math.min(soap.stock, Number(v) || 1))
    onUpdate({ ...item, quantity: n })
  }

  function setPrice(v) {
    const n = Math.max(0, Number(v) || 0)
    onUpdate({ ...item, unitPrice: n })
  }

  const imageUrl = getSoapImageUrl(soap.image_path)

  return (
    <div className={[styles.row, stockError ? styles.hasError : ''].join(' ')}>
      <div className={styles.soapInfo}>
        <div className={styles.thumb}>
          {imageUrl ? <img src={imageUrl} alt={soap.name} /> : <em>G</em>}
        </div>
        <div className={styles.details}>
          <span className={styles.name}>{soap.name}</span>
          <span className={styles.stock}>Stock: {soap.stock}</span>
          {stockError && <span className={styles.stockErr}>{stockError}</span>}
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.qtyWrap}>
          <button type="button" className={styles.qtyBtn} onClick={() => setQty(quantity - 1)} disabled={quantity <= 1}>−</button>
          <input
            type="number"
            value={quantity}
            onChange={e => setQty(e.target.value)}
            className={styles.qtyInput}
            min={1}
            max={soap.stock}
          />
          <button type="button" className={styles.qtyBtn} onClick={() => setQty(quantity + 1)} disabled={quantity >= soap.stock}>+</button>
        </div>

        <div className={styles.priceWrap}>
          <span className={styles.pricePrefix}>₹</span>
          <input
            type="number"
            value={unitPrice}
            onChange={e => setPrice(e.target.value)}
            className={styles.priceInput}
            min={0}
            step={0.01}
          />
        </div>

        <span className={styles.lineTotal}>{formatCurrency(lineTotal)}</span>

        <button type="button" className={styles.removeBtn} onClick={onRemove} aria-label="Remove">
          <TrashIcon />
        </button>
      </div>
    </div>
  )
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 4h12M6 4V2h4v2M5 4l.5 10h5L11 4"/>
    </svg>
  )
}
