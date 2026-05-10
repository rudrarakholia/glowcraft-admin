import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useSupabaseQuery } from '../../hooks/useSupabaseQuery'
import { displayPhone } from '../../lib/formatters'
import { SearchInput } from '../../components/ui/SearchInput'
import { Spinner } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { Eyebrow } from '../../components/ui/Eyebrow'
import { SectionTitle } from '../../components/ui/SectionTitle'
import styles from './CustomersListPage.module.css'

export function CustomersListPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')

  const { data: customers, loading, error } = useSupabaseQuery(async () => {
    const { data, error } = await supabase
      .from('customers')
      .select('id, name, phone, created_at')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  }, [])

  const filtered = (customers ?? []).filter(c => {
    if (!search.trim()) return true
    const q = search.toLowerCase()
    return c.name.toLowerCase().includes(q) || c.phone.includes(q.replace(/\D/g, ''))
  })

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <Eyebrow>Customers</Eyebrow>
          <SectionTitle>Your <em>Customers</em></SectionTitle>
        </div>
      </div>

      <SearchInput placeholder="Search by name or phone…" value={search} onChange={e => setSearch(e.target.value)} />

      {loading && <div className={styles.center}><Spinner size={32} /></div>}
      {error && <p className={styles.err}>Failed to load customers.</p>}

      {!loading && !error && filtered.length === 0 && (
        <EmptyState title="No customers yet" body="Customers are added automatically when you record a sale." />
      )}

      {!loading && filtered.length > 0 && (
        <div className={styles.list}>
          {filtered.map(c => (
            <div key={c.id} className={styles.row} onClick={() => navigate(`/customers/${c.id}`)} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate(`/customers/${c.id}`)}>
              <div className={styles.avatar}>{c.name.charAt(0).toUpperCase()}</div>
              <div className={styles.info}>
                <span className={styles.name}>{c.name}</span>
                <span className={styles.phone}>{displayPhone(c.phone)}</span>
              </div>
              <span className={styles.arrow}>›</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
