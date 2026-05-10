import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { rpcCreateSale } from '../../lib/stock'
import { normalizePhone } from '../../lib/formatters'
import { useToast } from '../../components/ui/Toast'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Select } from '../../components/ui/Select'
import { Textarea } from '../../components/ui/Textarea'
import { Eyebrow } from '../../components/ui/Eyebrow'
import { SectionTitle } from '../../components/ui/SectionTitle'
import { CustomerPicker } from '../customers/CustomerPicker'
import { SoapPickerModal } from './SoapPickerModal'
import { LineItemRow } from './LineItemRow'
import { SaleSummary } from './SaleSummary'
import styles from './NewSalePage.module.css'

export function NewSalePage() {
  const navigate = useNavigate()
  const { addToast } = useToast()

  const [customer, setCustomer] = useState(null)
  const [items, setItems] = useState([])
  const [date, setDate] = useState(today())
  const [channel, setChannel] = useState('walk_in')
  const [paymentStatus, setPaymentStatus] = useState('paid')
  const [notes, setNotes] = useState('')
  const [pickerOpen, setPickerOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [stockErrors, setStockErrors] = useState({})

  function today() {
    return new Date().toISOString().split('T')[0]
  }

  function addItem(soap) {
    setItems(prev => [...prev, { soap, quantity: 1, unitPrice: Number(soap.price) }])
  }

  function updateItem(idx, updated) {
    setItems(prev => prev.map((it, i) => i === idx ? updated : it))
    setStockErrors(e => { const n = { ...e }; delete n[idx]; return n })
  }

  function removeItem(idx) {
    setItems(prev => prev.filter((_, i) => i !== idx))
    setStockErrors(e => { const n = {}; Object.keys(e).forEach(k => { if (Number(k) !== idx) n[Number(k) > idx ? Number(k) - 1 : k] = e[k] }); return n })
  }

  const canSubmit = customer && items.length > 0 && (customer.type !== 'new' || customer.name?.trim())

  async function handleSubmit() {
    if (!canSubmit) return
    setSaving(true)
    setStockErrors({})

    try {
      let customerId
      if (customer.type === 'existing') {
        customerId = customer.id
      } else {
        const phone = normalizePhone(customer.phone)
        const { data: existing } = await supabase.from('customers').select('id').eq('phone', phone).single()
        if (existing) {
          customerId = existing.id
        } else {
          const { data, error } = await supabase.from('customers').insert({ name: customer.name.trim(), phone, notes: customer.notes || null }).select().single()
          if (error) throw error
          customerId = data.id
        }
      }

      const saleId = await rpcCreateSale({
        customerId,
        saleDate: date,
        channel,
        paymentStatus,
        notes: notes.trim() || null,
        items: items.map(i => ({ soap_id: i.soap.id, quantity: i.quantity, unit_price: i.unitPrice })),
      })

      const total = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0)
      addToast(`Sale recorded — total ₹${total.toFixed(0)}`, 'success')
      navigate(`/sales/${saleId}`)
    } catch (err) {
      const msg = err?.message ?? ''
      const insufficientMatch = msg.match(/insufficient_stock:([a-f0-9-]{36})/)
      if (insufficientMatch) {
        const soapId = insufficientMatch[1]
        const idx = items.findIndex(i => i.soap.id === soapId)
        if (idx !== -1) {
          const { data } = await supabase.from('soaps').select('stock').eq('id', soapId).single()
          const avail = data?.stock ?? 0
          setStockErrors(e => ({ ...e, [idx]: `Stock changed — only ${avail} left. Adjust qty and try again.` }))
          setItems(prev => prev.map((it, i) => i === idx ? { ...it, soap: { ...it.soap, stock: avail }, quantity: Math.min(it.quantity, avail) } : it))
          addToast('Stock changed for one of the soaps. Please review.', 'error')
        }
      } else {
        addToast(msg || 'Sale could not be recorded.', 'error')
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Eyebrow>New Sale</Eyebrow>
          <SectionTitle>Record a <em>Sale</em></SectionTitle>
        </div>
        <Button variant="ghost" onClick={() => navigate(-1)}>← Back</Button>
      </div>

      <div className={styles.layout}>
        <div className={styles.formCol}>
          {/* Customer */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Customer</h3>
            <CustomerPicker value={customer} onChange={setCustomer} />
          </section>

          {/* Line items */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Soaps</h3>
            <div className={styles.items}>
              {items.map((item, idx) => (
                <LineItemRow
                  key={idx}
                  item={item}
                  onUpdate={updated => updateItem(idx, updated)}
                  onRemove={() => removeItem(idx)}
                  stockError={stockErrors[idx]}
                />
              ))}
            </div>
            <Button type="button" variant="outline" onClick={() => setPickerOpen(true)} className={styles.addItemBtn}>
              + Add Soap
            </Button>
          </section>

          {/* Meta */}
          <section className={styles.section}>
            <h3 className={styles.sectionTitle}>Details</h3>
            <div className={styles.metaGrid}>
              <Input label="Date" id="date" type="date" value={date} onChange={e => setDate(e.target.value)} />
              <Select label="Channel / Occasion" id="channel" value={channel} onChange={e => setChannel(e.target.value)}>
                <option value="walk_in">Walk-in</option>
                <option value="wedding">Wedding</option>
                <option value="gift">Gift</option>
                <option value="corporate">Corporate</option>
                <option value="baby_shower">Baby Shower</option>
                <option value="other">Other</option>
              </Select>
            </div>

            <div className={styles.paymentToggle}>
              <label className={styles.miniLabel}>Payment Status</label>
              <div className={styles.toggleBtns}>
                <button
                  type="button"
                  className={[styles.toggleBtn, paymentStatus === 'paid' ? styles.toggleActive : ''].join(' ')}
                  onClick={() => setPaymentStatus('paid')}
                >Paid</button>
                <button
                  type="button"
                  className={[styles.toggleBtn, paymentStatus === 'pending' ? styles.togglePending : ''].join(' ')}
                  onClick={() => setPaymentStatus('pending')}
                >Pending</button>
              </div>
            </div>

            <Textarea label="Notes (optional)" id="notes" rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Any notes about this sale…" />
          </section>
        </div>

        <div className={styles.summaryCol}>
          <SaleSummary items={items} canSubmit={canSubmit} loading={saving} onSubmit={handleSubmit} />
        </div>
      </div>

      <SoapPickerModal
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={addItem}
      />
    </div>
  )
}
