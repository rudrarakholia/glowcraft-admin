import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { uploadSoapImage, deleteSoapImage, getSoapImageUrl, downscaleImage } from '../../lib/stock'
import { useToast } from '../../components/ui/Toast'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Textarea } from '../../components/ui/Textarea'
import { Select } from '../../components/ui/Select'
import { ImageUpload } from '../../components/ui/ImageUpload'
import { StockBadge } from '../../components/ui/StockBadge'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Spinner } from '../../components/ui/Spinner'
import { Eyebrow } from '../../components/ui/Eyebrow'
import { SectionTitle } from '../../components/ui/SectionTitle'
import { StockAdjustModal } from './StockAdjustModal'
import styles from './SoapEditorPage.module.css'

const EMPTY = { name: '', recipe: '', ingredients: '', price: '', low_stock_at: 5, category: '', notes: '' }

export function SoapEditorPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { addToast } = useToast()

  const [form, setForm] = useState(EMPTY)
  const [soap, setSoap] = useState(null)
  const [loadingData, setLoadingData] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmArchive, setConfirmArchive] = useState(false)
  const [adjustOpen, setAdjustOpen] = useState(false)
  const [pendingFile, setPendingFile] = useState(null)
  const [removeImage, setRemoveImage] = useState(false)
  const [errors, setErrors] = useState({})
  const [adjustHistory, setAdjustHistory] = useState([])

  useEffect(() => {
    if (!isEdit) return
    setLoadingData(true)
    Promise.all([
      supabase.from('soaps').select('*').eq('id', id).single(),
      supabase.from('stock_adjustments').select('*').eq('soap_id', id).order('created_at', { ascending: false }).limit(20)
    ]).then(([{ data, error }, { data: adj }]) => {
      if (error) { addToast('Soap not found.', 'error'); navigate('/inventory'); return }
      setSoap(data)
      setForm({
        name: data.name ?? '',
        recipe: data.recipe ?? '',
        ingredients: (data.ingredients ?? []).join(', '),
        price: data.price ?? '',
        low_stock_at: data.low_stock_at ?? 5,
        category: data.category ?? '',
        notes: data.notes ?? '',
      })
      setAdjustHistory(adj ?? [])
      setLoadingData(false)
    })
  }, [id, isEdit, navigate, addToast])

  function set(field, value) {
    setForm(f => ({ ...f, [field]: value }))
    setErrors(e => ({ ...e, [field]: undefined }))
  }

  function validate() {
    const e = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.price || isNaN(form.price) || Number(form.price) < 0) e.price = 'Enter a valid price'
    return e
  }

  async function handleSave(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }

    setSaving(true)
    try {
      const payload = {
        name: form.name.trim(),
        recipe: form.recipe.trim() || null,
        ingredients: form.ingredients ? form.ingredients.split(',').map(s => s.trim()).filter(Boolean) : [],
        price: Number(form.price),
        low_stock_at: Number(form.low_stock_at) || 5,
        category: form.category || null,
        notes: form.notes.trim() || null,
        updated_at: new Date().toISOString(),
      }

      let soapId = id
      if (!isEdit) {
        const { data, error } = await supabase.from('soaps').insert(payload).select().single()
        if (error) throw error
        soapId = data.id
      } else {
        const { error } = await supabase.from('soaps').update(payload).eq('id', id)
        if (error) throw error
      }

      // Handle image
      if (pendingFile) {
        const file = await downscaleImage(pendingFile)
        const oldPath = soap?.image_path ?? null
        const newPath = await uploadSoapImage(soapId, file)
        await supabase.from('soaps').update({ image_path: newPath }).eq('id', soapId)
        if (oldPath) deleteSoapImage(oldPath).catch(() => {})
      } else if (removeImage && soap?.image_path) {
        await supabase.from('soaps').update({ image_path: null }).eq('id', soapId)
        deleteSoapImage(soap.image_path).catch(() => {})
      }

      addToast(isEdit ? 'Soap updated.' : 'Soap added.', 'success')
      navigate(`/inventory/${soapId}`)
    } catch (err) {
      addToast(err.message || 'Save failed.', 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      const { error } = await supabase.from('soaps').delete().eq('id', id)
      if (error) {
        if (error.code === '23503') {
          addToast('Cannot delete — this soap has sales history. Archive it instead.', 'error')
          setConfirmDelete(false)
          setDeleting(false)
          return
        }
        throw error
      }
      if (soap?.image_path) deleteSoapImage(soap.image_path).catch(() => {})
      addToast('Soap deleted.', 'success')
      navigate('/inventory')
    } catch (err) {
      addToast(err.message || 'Delete failed.', 'error')
      setDeleting(false)
      setConfirmDelete(false)
    }
  }

  async function handleArchive() {
    try {
      await supabase.from('soaps').update({ is_archived: !soap.is_archived }).eq('id', id)
      addToast(soap.is_archived ? 'Soap unarchived.' : 'Soap archived.', 'success')
      navigate('/inventory')
    } catch {
      addToast('Archive failed.', 'error')
    } finally {
      setConfirmArchive(false)
    }
  }

  if (loadingData) return <div className={styles.center}><Spinner size={36} /></div>

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Eyebrow>{isEdit ? 'Edit Soap' : 'New Soap'}</Eyebrow>
          <SectionTitle>{isEdit ? <em>{soap?.name}</em> : <>Add a <em>Soap</em></>}</SectionTitle>
        </div>
        <Button variant="ghost" onClick={() => navigate(-1)}>← Back</Button>
      </div>

      <form onSubmit={handleSave} className={styles.layout}>
        <div className={styles.imageCol}>
          <ImageUpload
            currentUrl={getSoapImageUrl(soap?.image_path)}
            onFile={f => { setPendingFile(f); setRemoveImage(false) }}
            onRemove={() => { setPendingFile(null); setRemoveImage(true) }}
          />
          {isEdit && (
            <div className={styles.stockSection}>
              <div className={styles.stockRow}>
                <StockBadge stock={soap?.stock ?? 0} lowStockAt={soap?.low_stock_at ?? 5} />
                <Button type="button" variant="outline" size="sm" onClick={() => setAdjustOpen(true)}>Adjust</Button>
              </div>
              {adjustHistory.length > 0 && (
                <div className={styles.adjHistory}>
                  <p className={styles.adjTitle}>Recent adjustments</p>
                  {adjustHistory.slice(0, 5).map(a => (
                    <div key={a.id} className={styles.adjRow}>
                      <span className={a.delta > 0 ? styles.adjPos : styles.adjNeg}>
                        {a.delta > 0 ? '+' : ''}{a.delta}
                      </span>
                      <span className={styles.adjReason}>{a.reason ?? '—'}</span>
                      <span className={styles.adjDate}>{new Date(a.created_at).toLocaleDateString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <div className={styles.formCol}>
          <Input label="Soap Name" id="name" value={form.name} onChange={e => set('name', e.target.value)} error={errors.name} required />

          <div className={styles.row2}>
            <Input label="Price (₹)" id="price" type="number" min="0" step="0.01" value={form.price} onChange={e => set('price', e.target.value)} error={errors.price} required />
            <Input label="Low-stock alert at" id="low_stock_at" type="number" min="0" value={form.low_stock_at} onChange={e => set('low_stock_at', e.target.value)} />
          </div>

          <Select label="Category" id="category" value={form.category} onChange={e => set('category', e.target.value)}>
            <option value="">No category</option>
            <option value="wedding">Wedding</option>
            <option value="baby_shower">Baby Shower</option>
            <option value="corporate">Corporate</option>
            <option value="gift">Gift</option>
            <option value="other">Other</option>
          </Select>

          <Input
            label="Ingredients (comma separated)"
            id="ingredients"
            value={form.ingredients}
            onChange={e => set('ingredients', e.target.value)}
            placeholder="coconut oil, shea butter, lavender EO…"
          />

          <Textarea label="Recipe / Process" id="recipe" rows={5} value={form.recipe} onChange={e => set('recipe', e.target.value)} placeholder="Cold process. Mix lye with…" />

          <Textarea label="Notes" id="notes" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Internal notes…" />

          <div className={styles.actions}>
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Soap'}</Button>
            {isEdit && (
              <>
                <Button type="button" variant="outline" onClick={() => setConfirmArchive(true)}>
                  {soap?.is_archived ? 'Unarchive' : 'Archive'}
                </Button>
                <Button type="button" variant="danger" onClick={() => setConfirmDelete(true)}>Delete</Button>
              </>
            )}
          </div>
        </div>
      </form>

      {isEdit && (
        <>
          <StockAdjustModal
            open={adjustOpen}
            onClose={() => setAdjustOpen(false)}
            soap={soap}
            onAdjusted={() => {
              supabase.from('soaps').select('*').eq('id', id).single().then(({ data }) => data && setSoap(data))
              supabase.from('stock_adjustments').select('*').eq('soap_id', id).order('created_at', { ascending: false }).limit(20).then(({ data }) => setAdjustHistory(data ?? []))
            }}
          />
          <ConfirmDialog
            open={confirmDelete}
            onClose={() => setConfirmDelete(false)}
            onConfirm={handleDelete}
            title="Delete soap?"
            body="This cannot be undone. If this soap has sales history, archive it instead to preserve records."
            confirmLabel="Delete"
            loading={deleting}
          />
          <ConfirmDialog
            open={confirmArchive}
            onClose={() => setConfirmArchive(false)}
            onConfirm={handleArchive}
            title={soap?.is_archived ? 'Unarchive soap?' : 'Archive soap?'}
            body={soap?.is_archived ? 'This will make the soap visible again in pickers.' : 'Archived soaps are hidden from pickers but sales history is preserved.'}
            confirmLabel={soap?.is_archived ? 'Unarchive' : 'Archive'}
          />
        </>
      )}
    </div>
  )
}
