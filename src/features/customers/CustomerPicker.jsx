import { useState, useEffect, useRef } from 'react'
import { supabase } from '../../lib/supabase'
import { normalizePhone, displayPhone } from '../../lib/formatters'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import styles from './CustomerPicker.module.css'

export function CustomerPicker({ value, onChange }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [open, setOpen] = useState(false)
  const [newMode, setNewMode] = useState(false)
  const [newName, setNewName] = useState('')
  const [newNotes, setNewNotes] = useState('')
  const debounced = useDebouncedValue(query, 200)
  const wrapRef = useRef()

  useEffect(() => {
    function onClickOut(e) { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onClickOut)
    return () => document.removeEventListener('mousedown', onClickOut)
  }, [])

  useEffect(() => {
    if (!debounced.trim()) { setResults([]); return }
    const normalized = normalizePhone(debounced)
    supabase.from('customers')
      .select('id, name, phone')
      .or(`name.ilike.%${debounced}%,phone.eq.${normalized}`)
      .order('created_at', { ascending: false })
      .limit(8)
      .then(({ data }) => setResults(data ?? []))
  }, [debounced])

  function selectCustomer(c) {
    onChange({ type: 'existing', id: c.id, name: c.name, phone: c.phone })
    setQuery('')
    setOpen(false)
    setNewMode(false)
  }

  function setNewCustomer() {
    const normalized = normalizePhone(query)
    onChange({ type: 'new', name: newName, phone: normalized, notes: newNotes })
  }

  useEffect(() => {
    if (value?.type === 'new') setNewCustomer()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [newName, newNotes])

  const normalized = normalizePhone(query)
  const validPhone = normalized.length >= 10

  if (value) {
    return (
      <div className={styles.selected}>
        <div className={styles.selectedInfo}>
          <span className={styles.selectedName}>{value.name}</span>
          <span className={styles.selectedPhone}>{displayPhone(value.phone)}</span>
        </div>
        <button type="button" className={styles.changeBtn} onClick={() => { onChange(null); setQuery(''); setNewMode(false); }}>
          Change
        </button>
      </div>
    )
  }

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <label className={styles.label}>Customer phone or name</label>
      <div className={styles.inputWrap}>
        <svg className={styles.searchIcon} viewBox="0 0 20 20" fill="none">
          <circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <input
          type="text"
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); setNewMode(false) }}
          onFocus={() => setOpen(true)}
          placeholder="Search by phone or name…"
          className={styles.input}
        />
      </div>
      <p className={styles.tip}>Tip: search by phone or name</p>

      {open && query.trim() && (
        <div className={styles.dropdown}>
          {results.map(c => (
            <button key={c.id} type="button" className={styles.dropItem} onClick={() => selectCustomer(c)}>
              <span className={styles.dName}>{c.name}</span>
              <span className={styles.dPhone}>{displayPhone(c.phone)}</span>
            </button>
          ))}
          {results.length === 0 && validPhone && !newMode && (
            <button type="button" className={styles.newCustomerBtn} onClick={() => setNewMode(true)}>
              + New customer: {displayPhone(normalized)}
            </button>
          )}
          {results.length === 0 && !validPhone && (
            <p className={styles.noResult}>No results. Enter a valid phone number to add a new customer.</p>
          )}
        </div>
      )}

      {newMode && (
        <div className={styles.newForm}>
          <p className={styles.newPhone}>Phone: <strong>{displayPhone(normalized)}</strong></p>
          <div className={styles.newField}>
            <label className={styles.label}>Name <span className={styles.req}>*</span></label>
            <input
              type="text"
              value={newName}
              onChange={e => { setNewName(e.target.value); setNewCustomer() }}
              placeholder="Customer name"
              className={styles.input}
              autoFocus
            />
          </div>
          <div className={styles.newField}>
            <label className={styles.label}>Notes (optional)</label>
            <input type="text" value={newNotes} onChange={e => { setNewNotes(e.target.value); setNewCustomer() }} placeholder="e.g. prefers lavender" className={styles.input} />
          </div>
          {newName.trim() && (
            <div className={styles.newConfirm}>
              <span className={styles.newReady}>✓ Will create: {newName}</span>
              <button type="button" className={styles.changeBtn} onClick={() => setNewMode(false)}>Cancel</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
