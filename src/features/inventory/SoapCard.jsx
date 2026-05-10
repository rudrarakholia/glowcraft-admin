import { useNavigate } from 'react-router-dom'
import { getSoapImageUrl } from '../../lib/stock'
import { formatCurrency, formatCategory } from '../../lib/formatters'
import { StockBadge } from '../../components/ui/StockBadge'
import styles from './SoapCard.module.css'

export function SoapCard({ soap }) {
  const navigate = useNavigate()
  const imageUrl = getSoapImageUrl(soap.image_path)

  return (
    <div className={styles.card} onClick={() => navigate(`/inventory/${soap.id}`)} role="button" tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && navigate(`/inventory/${soap.id}`)}>
      <div className={styles.imageWrap}>
        {imageUrl ? (
          <img src={imageUrl} alt={soap.name} className={styles.image} loading="lazy" />
        ) : (
          <div className={styles.placeholder}>
            <em>G</em>
          </div>
        )}
        {soap.is_archived && <div className={styles.archivedBadge}>Archived</div>}
      </div>
      <div className={styles.info}>
        <h3 className={styles.name}>{soap.name}</h3>
        {soap.category && <span className={styles.category}>{formatCategory(soap.category)}</span>}
        <div className={styles.meta}>
          <span className={styles.price}>{formatCurrency(soap.price)}</span>
          <StockBadge stock={soap.stock} lowStockAt={soap.low_stock_at} />
        </div>
      </div>
    </div>
  )
}
