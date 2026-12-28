import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { toIsoDate, today } from '../lib/dates.js'
import Button from './Button.jsx'
import SettingsSection from './SettingsSection.jsx'
import { t } from '../lib/i18n.js'

export default function BackupSettings() {
  const { items, lastSync } = useData()
  const toast = useToast()
  const time = lastSync?.toLocaleTimeString('he-IL', { hour: '2-digit', minute: '2-digit' })

  // קובץ גיבוי עם כל פרטי המוצרים. התמונות והמסמכים עצמם נשארים בענן.
  const downloadBackup = async () => {
    const data = JSON.stringify({ exported: new Date().toISOString(), items }, null, 1)
    const name = `docuhome-backup-${toIsoDate(today())}.json`
    // באפליקציה במסך מלא אין כפתור חזרה של הדפדפן, אז שומרים דרך חלון השיתוף של הטלפון
    const file = new File([data], name, { type: 'application/json' })
    if (window.matchMedia('(display-mode: standalone)').matches && navigator.canShare?.({ files: [file] })) {
      try {
        return await navigator.share({ files: [file] })
      } catch (error) {
        if (error.name === 'AbortError') return
      }
    }
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = name
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    toast(t('קובץ הגיבוי ירד למכשיר'))
  }

  return (
    <SettingsSection
      icon="cloud_done"
      title={t('גיבוי אוטומטי לענן')}
      subtitle={[
        t('כל הקבלות ותעודות האחריות נשמרות אוטומטית בענן.'),
        time && t('סנכרון אחרון: היום ב-{time}.', { time }),
        t('הקובץ כולל את פרטי המוצרים, בלי התמונות.'),
      ]
        .filter(Boolean)
        .join(' ')}
      action={
        <Button variant="secondary" icon="download" iconSize={18} iconClass="text-primary" onClick={downloadBackup}>
          {t('הורדת קובץ גיבוי')}
        </Button>
      }
    />
  )
}
