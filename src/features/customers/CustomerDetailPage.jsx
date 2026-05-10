import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery'
import { formatCurrency, formatDate, formatChannel, displayPhone } from '../../lib/formatters'
import { Tag } from '../../components/ui/Tag'
import { Button } from '../../components/ui/Button'
import { Stat } from '../../components/ui/Stat'
import { Spinner } from '../../components/ui/Spinner'
import { Eyebrow } from '../../components/ui/Eyebrow'
import { SectionTitle } from '../../components/ui/SectionTitle'
import styles from './CustomerDetailPage.module.css'

export function CustomerDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data, loading, error } = useSupabaseQuery(async () => {
    const [{ data: customer }, { data: sales }] = await Promise.all([
      supabase.from('customers').select('*').eq('id', id).single(),
      supabase.from('sales').select('id, sale_date, total, channel, payment_status').eq('customer_id', id).order('sale_date', { ascending: false }),
    ])
    const lifetime = (sales ?? []).reduce((s, x) => s + Number(x.total), 0)
    const lastDate = sales?.[0]?.sale_date ?? null
    return { customer, sales: sales ?? [], lifetime, lastDate }
  }, [id])

  if (loading) return <div className={styles.center}><Spinner size={36} /></div>
  if (error || !data?.customer) return <p className={styles.err}>Customer not found. <Link to="/customers">Back</Link></p>

  const { customer, sales, lifetime, lastDate } = data

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Eyebrow>Customer</Eyebrow>
          <SectionTitle><em>{customer.name}</em></SectionTitle>
        </div>
        <Button variant="ghost" onClick={() => navigate(-1)}>← Back</Button>
      </div>

      <div className={styles.profile}>
        <div className={styles.avatar}>{customer.name.charAt(0).toUpperCase()}</div>
        <div className={styles.profileInfo}>
          <p className={styles.phone}>{displayPhone(customer.phone)}</p>
          {customer.notes && <p className={styles.notes}>{customer.notes}</p>}
          <p className={styles.since}>Customer since {formatDate(customer.created_at)}</p>
        </div>
      </div>

      <div className={styles.stats}>
        <Stat eyebrow="Lifetime Spent" value={formatCurrency(lifetime)} />
        <Stat eyebrow="Total Orders" value={String(sales.length)} />
        {lastDate && <Stat eyebrow="Last Purchase" value={formatDate(lastDate)} />}
      </div>

      <div>
        <h3 className={styles.sectionTitle}>Purchase History</h3>
        {sales.length === 0 && <p className={styles.empty}>No sales recorded yet.</p>}
        <div className={styles.saleList}>
          {sales.map(s => (
            <div key={s.id} className={styles.saleRow} onClick={() => navigate(`/sales/${s.id}`)} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate(`/sales/${s.id}`)}>
              <div className={styles.saleInfo}>
                <span className={styles.saleDate}>{formatDate(s.sale_date)}</span>
                <Tag variant="neutral">{formatChannel(s.channel)}</Tag>
              </div>
              <div className={styles.saleMeta}>
                <Tag variant={s.payment_status === 'paid' ? 'success' : 'warning'}>{s.payment_status}</Tag>
                <span className={styles.saleTotal}>{formatCurrency(s.total)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
