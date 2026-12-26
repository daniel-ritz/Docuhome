import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import Button from './Button.jsx'
import SettingsSection from './SettingsSection.jsx'

export default function BackupSettings() {
  const { items, lastSync } = useData()
  const toast = useToast()
  const time = lastSync?.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })

  const copyBackup = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify({ exported: new Date().toISOString(), items }, null, 1))
      toast('הגיבוי הועתק. אפשר להדביק אותו בקובץ')
    } catch {
      toast('הדפדפן לא אפשר העתקה')
    }
  }

  return (
    <SettingsSection
      icon="cloud_done"
      title="גיבוי אוטומטי לענן"
      subtitle={`כל הקבלות ותעודות האחריות נשמרות אוטומטית בענן.${time ? ` סנכרון אחרון: היום ב-${time}.` : ''}`}
      action={
        <Button variant="secondary" icon="backup" iconSize={18} iconClass="text-primary" onClick={copyBackup}>
          העתקת גיבוי עכשיו
        </Button>
      }
    />
  )
}
