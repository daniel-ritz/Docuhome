import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import Card from './Card.jsx'
import { inputClass, Label } from './Field.jsx'
import Icon from './Icon.jsx'
import { rich, t } from '../lib/i18n.js'

function Toggle({ name, icon, text, defaultChecked }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-outline-variant bg-surface-container-low p-3.5">
      <span className="flex items-center gap-3">
        <Icon name={icon} className="text-primary" />
        <Label>{text}</Label>
      </span>
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="h-5 w-5 rounded text-primary focus:ring-primary" />
    </label>
  )
}

export default function NotificationForm() {
  const { user } = useAuth()
  const { settings, soonDays, saveSettings } = useData()
  const toast = useToast()
  const notify = settings.notify || {}

  const save = async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      await saveSettings({
        notify: { email: form.has('email'), push: notify.push !== false, days: Number(form.get('days')) },
      })
      toast(t('ההעדפות נשמרו'))
    } catch {
      toast(t('השמירה נכשלה'))
    }
  }

  return (
    <Card as="aside" className="flex flex-col gap-lg p-md sm:p-lg lg:col-span-4">
      <div className="flex flex-col gap-xs">
        <h2 className="font-heading text-headline-sm text-on-surface">{t('הגדרות התראות')}</h2>
        <p className="text-body-md text-on-surface-variant">{t('בחרו איך ומתי תרצו לקבל תזכורות.')}</p>
      </div>
      <form onSubmit={save} className="flex flex-col gap-lg">
        <div className="flex flex-col gap-md">
          <Toggle name="email" icon="mail" text={t('התראות באימייל')} defaultChecked={notify.email !== false} />
          <div className="flex items-center justify-between gap-3 rounded-lg border border-dashed border-outline-variant p-3.5 text-on-surface-variant">
            <span className="flex items-center gap-3 text-label-lg">
              <Icon name="notifications_active" />
              {t('התראות לטלפון')}
            </span>
            <Badge tone="neutral">{t('בקרוב')}</Badge>
          </div>
        </div>
        <label className="flex flex-col gap-sm">
          <Label>{t('כמה ימים מראש להתריע?')}</Label>
          <select name="days" defaultValue={soonDays} className={inputClass()}>
            {[7, 14, 30, 60].map((days) => (
              <option key={days} value={days}>
                {t('{days} ימים לפני פקיעה', { days })}
              </option>
            ))}
          </select>
        </label>
        <p className="break-words text-label-sm text-on-surface-variant">
          {rich(
            'נשלח מייל אחד לפני כל תאריך סיום של אחריות או ביטוח, לכתובת שאיתה נכנסים לאתר: {email}. אם המייל לא הגיע, חפשו אותו בתיקיית הספאם וסמנו "לא ספאם".',
            { email: <bdi>{user?.email}</bdi> },
          )}
        </p>
        <Button type="submit" className="w-full">
          {t('שמירת העדפות')}
        </Button>
      </form>
    </Card>
  )
}
