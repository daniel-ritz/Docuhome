import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import Button from './Button.jsx'
import Card from './Card.jsx'
import { inputClass, Label } from './Field.jsx'
import Icon from './Icon.jsx'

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
  const { settings, soonDays, saveSettings } = useData()
  const toast = useToast()
  const notify = settings.notify || {}

  const save = async (e) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    try {
      await saveSettings({
        notify: { email: form.has('email'), push: form.has('push'), days: Number(form.get('days')) },
      })
      toast('ההעדפות נשמרו')
    } catch {
      toast('השמירה נכשלה')
    }
  }

  return (
    <Card as="aside" className="flex flex-col gap-lg p-md sm:p-lg lg:col-span-4">
      <div className="flex flex-col gap-xs">
        <h2 className="font-heading text-headline-sm text-on-surface">הגדרות התראות</h2>
        <p className="text-body-md text-on-surface-variant">בחרו איך ומתי תרצו לקבל תזכורות.</p>
      </div>
      <form onSubmit={save} className="flex flex-col gap-lg">
        <div className="flex flex-col gap-md">
          <Toggle name="email" icon="mail" text="התראות באימייל" defaultChecked={notify.email !== false} />
          <Toggle name="push" icon="notifications_active" text="התראות דחיפה (Push)" defaultChecked={notify.push !== false} />
        </div>
        <label className="flex flex-col gap-sm">
          <Label>כמה ימים מראש להתריע?</Label>
          <select name="days" defaultValue={soonDays} className={inputClass()}>
            {[7, 14, 30, 60].map((days) => (
              <option key={days} value={days}>
                {days} ימים לפני פקיעה
              </option>
            ))}
          </select>
        </label>
        <p className="text-label-sm text-on-surface-variant">
          בגרסה הנוכחית התזכורות מוצגות באתר. שליחה באימייל וב-Push תתווסף בהמשך.
        </p>
        <Button type="submit" className="w-full">
          שמירת העדפות
        </Button>
      </form>
    </Card>
  )
}
