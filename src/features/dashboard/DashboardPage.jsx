import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery'
import { formatCurrency, formatDate, formatChannel, displayPhone } from '../../lib/formatters'
import { Stat } from '../../components/ui/Stat'
import { Card } from '../../components/ui/Card'
import { Tag } from '../../components/ui/Tag'
import { Button } from '../../components/ui/Button'
import { StockBadge } from '../../components/ui/StockBadge'
import { Spinner } from '../../components/ui/Spinner'
import { Eyebrow } from '../../components/ui/Eyebrow'
import { SectionTitle } from '../../components/ui/SectionTitle'
import { getSoapImageUrl } from '../../lib/stock'
import styles from './DashboardPage.module.css'

export function DashboardPage() {
  const navigate = useNavigate()

  const { data, loading } = useSupabaseQuery(async () => {
    const now = new Date()
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0]

    const [
      { data: allSales },
      { data: monthSales },
      { data: soaps },
      { data: recentSales },
    ] = await Promise.all([
      supabase.from('sales').select('total'),
      supabase.from('sales').select('total').gte('sale_date', startOfMonth),
      supabase.from('soaps').select('id, name, stock, low_stock_at, image_path').eq('is_archived', false),
      supabase.from('sales').select('id, sale_date, total, channel, payment_status, customers(name, phone)').order('created_at', { ascending: false }).limit(5),
    ])

    const totalRevenue = (allSales ?? []).reduce((s, x) => s + Number(x.total), 0)
    const monthRevenue = (monthSales ?? []).reduce((s, x) => s + Number(x.total), 0)
    const totalStock = (soaps ?? []).reduce((s, x) => s + x.stock, 0)
    const lowStock = (soaps ?? []).filter(s => s.stock <= s.low_stock_at)
    const outOfStock = (soaps ?? []).filter(s => s.stock === 0)

    // Top sellers: count from sale_items
    const { data: topItems } = await supabase
      .from('sale_items')
      .select('soap_id, quantity, soaps(id, name, image_path)')
      .order('quantity', { ascending: false })
      .limit(50)

    const soapTotals = {}
    ;(topItems ?? []).forEach(item => {
      const sid = item.soap_id
      if (!soapTotals[sid]) soapTotals[sid] = { soap: item.soaps, qty: 0 }
      soapTotals[sid].qty += item.quantity
    })
    const topSellers = Object.values(soapTotals).sort((a, b) => b.qty - a.qty).slice(0, 5)

    return { totalRevenue, monthRevenue, totalStock, lowStock, outOfStock, recentSales: recentSales ?? [], topSellers }
  }, [])

  if (loading) return <div className={styles.center}><Spinner size={36} /></div>
  if (!data) return null

  const { totalRevenue, monthRevenue, totalStock, lowStock, outOfStock, recentSales, topSellers } = data

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Eyebrow>Dashboard</Eyebrow>
          <SectionTitle>Good day, <em>GlowCraft</em></SectionTitle>
        </div>
        <Button onClick={() => navigate('/sales/new')}>+ New Sale</Button>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        <Card glass className={styles.statCard}>
          <Stat eyebrow="This Month" value={formatCurrency(monthRevenue)} />
        </Card>
        <Card glass className={styles.statCard}>
          <Stat eyebrow="All-Time Revenue" value={formatCurrency(totalRevenue)} />
        </Card>
        <Card glass className={styles.statCard}>
          <Stat eyebrow="Bars in Stock" value={String(totalStock)} sub={`${outOfStock.length} out of stock`} />
        </Card>
      </div>

      {/* Low stock alerts */}
      {lowStock.length > 0 && (
        <div>
          <h3 className={styles.sectionTitle}>Low Stock Alerts</h3>
          <div className={styles.alertList}>
            {lowStock.map(s => (
              <div key={s.id} className={styles.alertRow} onClick={() => navigate(`/inventory/${s.id}`)} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate(`/inventory/${s.id}`)}>
                <div className={styles.alertThumb}>
                  {s.image_path ? <img src={getSoapImageUrl(s.image_path)} alt={s.name} /> : <em>G</em>}
                </div>
                <span className={styles.alertName}>{s.name}</span>
                <StockBadge stock={s.stock} lowStockAt={s.low_stock_at} />
              </div>
            ))}
          </div>
        </div>
      )}

      <div className={styles.cols}>
        {/* Recent Sales */}
        <div>
          <div className={styles.sectionHeader}>
            <h3 className={styles.sectionTitle}>Recent Sales</h3>
            <button className={styles.viewAll} onClick={() => navigate('/sales')}>View all</button>
          </div>
          {recentSales.length === 0 && <p className={styles.empty}>No sales yet.</p>}
          <div className={styles.saleList}>
            {recentSales.map(s => (
              <div key={s.id} className={styles.saleRow} onClick={() => navigate(`/sales/${s.id}`)} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate(`/sales/${s.id}`)}>
                <div className={styles.saleInfo}>
                  <span className={styles.saleName}>{s.customers?.name ?? '—'}</span>
                  <span className={styles.saleDate}>{formatDate(s.sale_date)}</span>
                </div>
                <div className={styles.saleMeta}>
                  <Tag variant={s.payment_status === 'paid' ? 'success' : 'warning'}>{s.payment_status}</Tag>
                  <span className={styles.saleTotal}>{formatCurrency(s.total)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Sellers */}
        {topSellers.length > 0 && (
          <div>
            <h3 className={styles.sectionTitle}>Top Sellers</h3>
            <div className={styles.topList}>
              {topSellers.map(({ soap, qty }, i) => (
                <div key={soap?.id ?? i} className={styles.topRow} onClick={() => soap?.id && navigate(`/inventory/${soap.id}`)} role="button" tabIndex={0}>
                  <span className={styles.topRank}>{i + 1}</span>
                  <div className={styles.topThumb}>
                    {soap?.image_path ? <img src={getSoapImageUrl(soap.image_path)} alt={soap.name} /> : <em>G</em>}
                  </div>
                  <span className={styles.topName}>{soap?.name ?? '—'}</span>
                  <span className={styles.topQty}>{qty} sold</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
