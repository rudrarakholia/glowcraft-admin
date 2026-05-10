import { Tag } from './Tag'
import { formatStock } from '../../lib/formatters'

export function StockBadge({ stock, lowStockAt = 5 }) {
  if (stock === 0) return <Tag variant="danger">Out of stock</Tag>
  if (stock <= lowStockAt) return <Tag variant="warning">{formatStock(stock)} — low</Tag>
  return <Tag variant="success">{formatStock(stock)}</Tag>
}
