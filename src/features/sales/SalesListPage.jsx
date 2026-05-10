import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery'
import { formatCurrency, formatDate, formatChannel, displayPhone } from '../../lib/formatters'
import { Tag } from '../../components/ui/Tag'
import { Button } from '../../components/ui/Button'
import { SearchInput } from '../../components/ui/SearchInput'
import { Select } from '../../components/ui/Select'
import { Spinner } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { Eyebrow } from '../../components/ui/Eyebrow'
import { SectionTitle } from '../../components/ui/SectionTitle'
import styles from './SalesListPage.module.css'

export function SalesListPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [channel, setChannel] = useState('')

  const { data: sales, loading, error } = useSupabaseQuery(async () => {
    let q = supabase.from('sales')
      .select('*, customers(name, phone)')
      .order('sale_date', { ascending: false })
      .order('created_at', { ascending: false })
    if (status) q = q.eq('payment_status', status)
    if (channel) q = q.eq('channel', channel)
    const { data, error } = await q
    if (error) throw error
    return data
  }, [status, channel])

  const filtered = (sales ?? []).filter(s => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return (s.customers?.name ?? '').toLowerCase().includes(q) ||
      (s.customers?.phone ?? '').includes(q)
  })

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Eyebrow>Sales</Eyebrow>
          <SectionTitle>Sales <em>History</em></SectionTitle>
        </div>
        <Button onClick={() => navigate('/sales/new')}>+ New Sale</Button>
      </div>

      <div className={styles.filters}>
        <SearchInput placeholder="Search customer…" value={search} onChange={e => setSearch(e.target.value)} className={styles.search} />
        <Select value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
        </Select>
        <Select value={channel} onChange={e => setChannel(e.target.value)}>
          <option value="">All channels</option>
          <option value="walk_in">Walk-in</option>
          <option value="wedding">Wedding</option>
          <option value="gift">Gift</option>
          <option value="corporate">Corporate</option>
          <option value="baby_shower">Baby Shower</option>
          <option value="other">Other</option>
        </Select>
      </div>

      {loading && <div className={styles.center}><Spinner size={32} /></div>}
      {error && <p className={styles.err}>Failed to load sales.</p>}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState title="No sales yet" body="Record your first sale to start tracking." action="New Sale" onAction={() => navigate('/sales/new')} />
      )}

      {!loading && filtered.length > 0 && (
        <div className={styles.list}>
          {filtered.map(sale => (
            <div key={sale.id} className={styles.row} onClick={() => navigate(`/sales/${sale.id}`)} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate(`/sales/${sale.id}`)}>
              <div className={styles.customer}>
                <span className={styles.name}>{sale.customers?.name ?? '—'}</span>
                <span className={styles.phone}>{displayPhone(sale.customers?.phone)}</span>
              </div>
              <div className={styles.meta}>
                <Tag variant={sale.payment_status === 'paid' ? 'success' : 'warning'}>
                  {sale.payment_status}
                </Tag>
                <Tag variant="neutral">{formatChannel(sale.channel)}</Tag>
              </div>
              <div className={styles.right}>
                <span className={styles.total}>{formatCurrency(sale.total)}</span>
                <span className={styles.date}>{formatDate(sale.sale_date)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
