import { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery'
import { getSoapImageUrl } from '../../lib/stock'
import { formatCurrency } from '../../lib/formatters'
import { StockBadge } from '../../components/ui/StockBadge'
import { Modal } from '../../components/ui/Modal'
import { SearchInput } from '../../components/ui/SearchInput'
import { Spinner } from '../../components/ui/Spinner'
import styles from './SoapPickerModal.module.css'

export function SoapPickerModal({ open, onClose, onSelect, excludeIds = [] }) {
  const [search, setSearch] = useState('')

  const { data: soaps, loading } = useSupabaseQuery(async () => {
    const { data, error } = await supabase.from('soaps').select('*').eq('is_archived', false).order('name')
    if (error) throw error
    return data
  }, [])

  const filtered = (soaps ?? []).filter(s => {
    if (excludeIds.includes(s.id)) return false
    if (!search.trim()) return true
    return s.name.toLowerCase().includes(search.toLowerCase())
  })

  return (
    <Modal open={open} onClose={onClose} title="Choose a Soap" maxWidth={520}>
      <div className={styles.wrap}>
        <SearchInput placeholder="Search soaps…" value={search} onChange={e => setSearch(e.target.value)} />
        {loading && <div className={styles.center}><Spinner /></div>}
        <div className={styles.grid}>
          {filtered.map(soap => (
            <button
              key={soap.id}
              type="button"
              className={[styles.item, soap.stock === 0 ? styles.outOfStock : ''].join(' ')}
              onClick={() => { if (soap.stock > 0) { onSelect(soap); onClose() } }}
              disabled={soap.stock === 0}
            >
              <div className={styles.img}>
                {soap.image_path ? (
                  <img src={getSoapImageUrl(soap.image_path)} alt={soap.name} />
                ) : (
                  <div className={styles.placeholder}><em>G</em></div>
                )}
              </div>
              <div className={styles.info}>
                <span className={styles.name}>{soap.name}</span>
                <span className={styles.price}>{formatCurrency(soap.price)}</span>
                <StockBadge stock={soap.stock} lowStockAt={soap.low_stock_at} />
              </div>
            </button>
          ))}
          {!loading && filtered.length === 0 && (
            <p className={styles.empty}>No soaps found.</p>
          )}
        </div>
      </div>
    </Modal>
  )
}
