import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import styles from './AppShell.module.css'

const NAV = [
  { to: '/', label: 'Home', icon: HomeIcon, exact: true },
  { to: '/inventory', label: 'Inventory', icon: BoxIcon },
  { to: '/sales/new', label: 'Sell', icon: PlusIcon, isAction: true },
  { to: '/customers', label: 'Customers', icon: PeopleIcon },
  { to: '/sales', label: 'Sales', icon: ReceiptIcon, desktopOnly: true },
]

export function AppShell({ children }) {
  const [moreOpen, setMoreOpen] = useState(false)
  const navigate = useNavigate()

  function navClass({ isActive }) {
    return [styles.sideItem, isActive ? styles.sideActive : ''].join(' ')
  }

  return (
    <div className={styles.shell}>
      {/* Desktop sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.brand}>
          <em>GlowCraft</em>
          <span className={styles.brandSub}>Admin</span>
        </div>
        <nav className={styles.sideNav}>
          <NavLink to="/" end className={navClass}>
            <HomeIcon /> Home
          </NavLink>
          <NavLink to="/inventory" className={navClass}>
            <BoxIcon /> Inventory
          </NavLink>
          <NavLink to="/sales/new" className={navClass}>
            <PlusIcon /> New Sale
          </NavLink>
          <NavLink to="/sales" className={navClass}>
            <ReceiptIcon /> Sales
          </NavLink>
          <NavLink to="/customers" className={navClass}>
            <PeopleIcon /> Customers
          </NavLink>
        </nav>
        <div className={styles.sideBottom}>
          <NavLink to="/settings" className={navClass}>
            <GearIcon /> Settings
          </NavLink>
        </div>
      </aside>

      {/* Main content */}
      <main className={styles.main}>
        <div className="page-content">
          {children}
        </div>
      </main>

      {/* Mobile bottom bar */}
      <nav className={styles.bottomBar}>
        <MobileTab to="/" icon={<HomeIcon />} label="Home" exact />
        <MobileTab to="/inventory" icon={<BoxIcon />} label="Inventory" />
        <button className={styles.sellBtn} onClick={() => navigate('/sales/new')} aria-label="New sale">
          <PlusIcon />
        </button>
        <MobileTab to="/customers" icon={<PeopleIcon />} label="Customers" />
        <button className={styles.moreBtn} onClick={() => setMoreOpen(true)} aria-label="More">
          <MoreIcon />
          <span className={styles.tabLabel}>More</span>
        </button>
      </nav>

      {/* More sheet */}
      {moreOpen && (
        <div className={styles.moreBackdrop} onClick={() => setMoreOpen(false)}>
          <div className={styles.moreSheet} onClick={e => e.stopPropagation()}>
            <div className={styles.moreHandle} />
            <NavLink to="/sales" className={styles.moreItem} onClick={() => setMoreOpen(false)}>
              <ReceiptIcon /> Sales History
            </NavLink>
            <NavLink to="/settings" className={styles.moreItem} onClick={() => setMoreOpen(false)}>
              <GearIcon /> Settings
            </NavLink>
          </div>
        </div>
      )}
    </div>
  )
}

function MobileTab({ to, icon, label, exact }) {
  return (
    <NavLink
      to={to}
      end={exact}
      className={({ isActive }) => [styles.tab, isActive ? styles.tabActive : ''].join(' ')}
    >
      {icon}
      <span className={styles.tabLabel}>{label}</span>
    </NavLink>
  )
}

function HomeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M3 9.5L10 3l7 6.5V17a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z"/>
      <path d="M7 18v-7h6v7"/>
    </svg>
  )
}
function BoxIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2 6l8-3 8 3v8l-8 3-8-3V6z"/>
      <path d="M10 3v14M2 6l8 3 8-3"/>
    </svg>
  )
}
function PlusIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M11 4v14M4 11h14" strokeLinecap="round"/>
    </svg>
  )
}
function PeopleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="8" cy="6" r="3"/>
      <path d="M2 18c0-3.314 2.686-6 6-6s6 2.686 6 6"/>
      <path d="M15 9a3 3 0 010-6M18 18c0-2.761-1.343-5-3-5.5"/>
    </svg>
  )
}
function ReceiptIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M4 2h12v16l-2-1.5L12 18l-2-1.5L8 18l-2-1.5L4 18V2z"/>
      <path d="M7 7h6M7 10h6M7 13h4"/>
    </svg>
  )
}
function GearIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="10" cy="10" r="3"/>
      <path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.22 4.22l1.42 1.42M14.36 14.36l1.42 1.42M4.22 15.78l1.42-1.42M14.36 5.64l1.42-1.42"/>
    </svg>
  )
}
function MoreIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
      <circle cx="4" cy="10" r="1.5"/><circle cx="10" cy="10" r="1.5"/><circle cx="16" cy="10" r="1.5"/>
    </svg>
  )
}
