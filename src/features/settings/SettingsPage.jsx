import { useNavigate } from 'react-router-dom'
import { lock } from '../../lib/auth'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Eyebrow } from '../../components/ui/Eyebrow'
import { SectionTitle } from '../../components/ui/SectionTitle'
import styles from './SettingsPage.module.css'

export function SettingsPage() {
  const navigate = useNavigate()

  function handleLock() {
    lock()
    navigate('/')
    window.location.reload()
  }

  return (
    <div className={styles.page}>
      <div>
        <Eyebrow>Settings</Eyebrow>
        <SectionTitle>App <em>Settings</em></SectionTitle>
      </div>

      <Card className={styles.section}>
        <h3 className={styles.sectionTitle}>Access</h3>
        <p className={styles.desc}>Lock this app on this device. You will need the password to unlock it again.</p>
        <Button variant="danger" onClick={handleLock}>Lock App</Button>
      </Card>

      <Card className={styles.section}>
        <h3 className={styles.sectionTitle}>Security Notice</h3>
        <div className={styles.notice}>
          <p>This app uses a single shared password for access. The password is stored in the JavaScript bundle, which means it is not truly secret — anyone who inspects the page source can find it.</p>
          <p>This is acceptable for managing soap inventory and customer names/phone numbers, but <strong>do not store payment information or sensitive data</strong> here.</p>
          <p>If you want stronger security later, enable Supabase Auth (magic link for your email) and update the Row Level Security policies to require login. This takes about 30 minutes.</p>
        </div>
      </Card>

      <Card className={styles.section}>
        <h3 className={styles.sectionTitle}>About</h3>
        <p className={styles.desc}>GlowCraft Admin — internal inventory and CRM for GlowCraft handcrafted soaps.</p>
        <p className={styles.desc}>Built with React, Vite, and Supabase.</p>
      </Card>
    </div>
  )
}
