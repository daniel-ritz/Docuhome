import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { toIsoDate, today } from '../lib/dates.js'
import Button from './Button.jsx'
import SettingsSection from './SettingsSection.jsx'

export default function BackupSettings() {
  const { items, lastSync } = useData()
  const toast = useToast()
  const time = lastSync?.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })

  // קובץ גיבוי עם כל פרטי המוצרים. התמונות והמסמכים עצמם נשארים בענן.
  const downloadBackup = () => {
    const data = JSON.stringify({ exported: new Date().toISOString(), items }, null, 1)
    const url = URL.createObjectURL(new Blob([data], { type: 'application/json' }))
    const link = document.createElement('a')
    link.href = url
    link.download = `docuhome-backup-${toIsoDate(today())}.json`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast('קובץ הגיבוי ירד למכשיר')
  }

  return (
    <SettingsSection
      icon="cloud_done"
      title="גיבוי אוטומטי לענן"
      subtitle={`כל הקבלות ותעודות האחריות נשמרות אוטומטית בענן.${time ? ` סנכרון אחרון: היום ב-${time}.` : ''} הקובץ כולל את פרטי המוצרים, בלי התמונות.`}
      action={
        <Button variant="secondary" icon="download" iconSize={18} iconClass="text-primary" onClick={downloadBackup}>
          הורדת קובץ גיבוי
        </Button>
      }
    />
  )
}
