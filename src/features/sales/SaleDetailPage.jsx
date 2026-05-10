import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { rpcDeleteSale, rpcCreateSale } from '../../lib/stock'
import { formatCurrency, formatDate, formatChannel, displayPhone } from '../../lib/formatters'
import { useToast } from '../../components/ui/Toast'
import { Button } from '../../components/ui/Button'
import { Tag } from '../../components/ui/Tag'
import { Select } from '../../components/ui/Select'
import { Textarea } from '../../components/ui/Textarea'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Spinner } from '../../components/ui/Spinner'
import { Eyebrow } from '../../components/ui/Eyebrow'
import { SectionTitle } from '../../components/ui/SectionTitle'
import { getSoapImageUrl } from '../../lib/stock'
import styles from './SaleDetailPage.module.css'

export function SaleDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToast } = useToast()

  const [sale, setSale] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  async function load() {
    setLoading(true)
    const [{ data: s }, { data: si }] = await Promise.all([
      supabase.from('sales').select('*, customers(id, name, phone)').eq('id', id).single(),
      supabase.from('sale_items').select('*, soaps(id, name, image_path, price)').eq('sale_id', id),
    ])
    setSale(s)
    setItems(si ?? [])
    setLoading(false)
  }

  useEffect(() => { load() }, [id])

  async function toggleStatus() {
    const next = sale.payment_status === 'paid' ? 'pending' : 'paid'
    setUpdatingStatus(true)
    const { error } = await supabase.from('sales').update({ payment_status: next }).eq('id', id)
    if (error) { addToast('Update failed.', 'error') }
    else { setSale(s => ({ ...s, payment_status: next })); addToast(`Marked as ${next}.`, 'success') }
    setUpdatingStatus(false)
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await rpcDeleteSale(id)
      addToast('Sale deleted and stock restored.', 'success')
      navigate('/sales')
    } catch (err) {
      addToast(err.message || 'Delete failed.', 'error')
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  if (loading) return <div className={styles.center}><Spinner size={36} /></div>
  if (!sale) return <p className={styles.err}>Sale not found. <Link to="/sales">Back to sales</Link></p>

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Eyebrow>Sale</Eyebrow>
          <SectionTitle>{sale.customers?.name ?? 'Unknown'} — <em>{formatDate(sale.sale_date)}</em></SectionTitle>
        </div>
        <Button variant="ghost" onClick={() => navigate(-1)}>← Back</Button>
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          {/* Items */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Items</h3>
            <div className={styles.itemList}>
              {items.map(si => (
                <div key={si.id} className={styles.itemRow}>
                  <div className={styles.itemThumb}>
                    {si.soaps?.image_path
                      ? <img src={getSoapImageUrl(si.soaps.image_path)} alt={si.soaps.name} />
                      : <em>G</em>}
                  </div>
                  <div className={styles.itemInfo}>
                    <span className={styles.itemName}>{si.soaps?.name ?? '—'}</span>
                    <span className={styles.itemMeta}>{si.quantity} × {formatCurrency(si.unit_price)}</span>
                  </div>
                  <span className={styles.itemTotal}>{formatCurrency(si.line_total)}</span>
                </div>
              ))}
            </div>
            <div className={styles.totalRow}>
              <span className={styles.totalLabel}>Total</span>
              <span className={styles.totalAmount}>{formatCurrency(sale.total)}</span>
            </div>
          </div>

          {/* Notes */}
          {sale.notes && (
            <div className={styles.card}>
              <h3 className={styles.cardTitle}>Notes</h3>
              <p className={styles.notes}>{sale.notes}</p>
            </div>
          )}
        </div>

        <div className={styles.aside}>
          {/* Customer */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Customer</h3>
            <p className={styles.custName}>{sale.customers?.name}</p>
            <p className={styles.custPhone}>{displayPhone(sale.customers?.phone)}</p>
            <Link to={`/customers/${sale.customers?.id}`} className={styles.viewLink}>View profile →</Link>
          </div>

          {/* Meta */}
          <div className={styles.card}>
            <h3 className={styles.cardTitle}>Details</h3>
            <div className={styles.metaList}>
              <div className={styles.metaRow}><span className={styles.metaKey}>Date</span><span>{formatDate(sale.sale_date)}</span></div>
              <div className={styles.metaRow}><span className={styles.metaKey}>Channel</span><Tag variant="neutral">{formatChannel(sale.channel)}</Tag></div>
              <div className={styles.metaRow}>
                <span className={styles.metaKey}>Payment</span>
                <button type="button" onClick={toggleStatus} disabled={updatingStatus} className={styles.statusBtn}>
                  <Tag variant={sale.payment_status === 'paid' ? 'success' : 'warning'}>
                    {sale.payment_status}
                  </Tag>
                  <span className={styles.toggleHint}>{updatingStatus ? '…' : '(toggle)'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className={styles.actions}>
            <Button variant="danger" onClick={() => setConfirmDelete(true)}>Delete Sale</Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Delete this sale?"
        body="Stock will be restored to all soaps in this sale. This cannot be undone."
        confirmLabel="Delete Sale"
        loading={deleting}
      />
    </div>
  )
}
