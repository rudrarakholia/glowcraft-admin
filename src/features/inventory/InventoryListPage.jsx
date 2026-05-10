import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery'
import { SoapCard } from './SoapCard'
import { Button } from '../../components/ui/Button'
import { SearchInput } from '../../components/ui/SearchInput'
import { Select } from '../../components/ui/Select'
import { Spinner } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { Eyebrow } from '../../components/ui/Eyebrow'
import { SectionTitle } from '../../components/ui/SectionTitle'
import styles from './InventoryListPage.module.css'

export function InventoryListPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [showArchived, setShowArchived] = useState(false)

  const { data: soaps, loading, error } = useSupabaseQuery(async () => {
    let q = supabase.from('soaps').select('*').order('name')
    if (!showArchived) q = q.eq('is_archived', false)
    const { data, error } = await q
    if (error) throw error
    return data
  }, [showArchived])

  const filtered = (soaps ?? []).filter(s => {
    const q = search.toLowerCase()
    const matchSearch = !q || s.name.toLowerCase().includes(q) || (s.category ?? '').toLowerCase().includes(q)
    const matchCat = !category || s.category === category
    return matchSearch && matchCat
  })

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Eyebrow>Inventory</Eyebrow>
          <SectionTitle>Your <em>Soaps</em></SectionTitle>
        </div>
        <Button onClick={() => navigate('/inventory/new')}>+ Add Soap</Button>
      </div>

      <div className={styles.filters}>
        <SearchInput
          placeholder="Search soaps…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          className={styles.search}
        />
        <Select value={category} onChange={e => setCategory(e.target.value)} className={styles.catFilter}>
          <option value="">All categories</option>
          <option value="wedding">Wedding</option>
          <option value="baby_shower">Baby Shower</option>
          <option value="corporate">Corporate</option>
          <option value="gift">Gift</option>
          <option value="other">Other</option>
        </Select>
        <label className={styles.archivedToggle}>
          <input type="checkbox" checked={showArchived} onChange={e => setShowArchived(e.target.checked)} />
          Show archived
        </label>
      </div>

      {loading && <div className={styles.center}><Spinner size={32} /></div>}
      {error && <p className={styles.errorMsg}>Failed to load soaps. Please refresh.</p>}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState
          title="No soaps yet"
          body="Add your first soap to start managing your inventory."
          action="Add Soap"
          onAction={() => navigate('/inventory/new')}
        />
      )}

      {!loading && filtered.length > 0 && (
        <div className={styles.grid}>
          {filtered.map(soap => <SoapCard key={soap.id} soap={soap} />)}
        </div>
      )}
    </div>
  )
}
