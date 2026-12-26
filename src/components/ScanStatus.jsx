import Icon from './Icon.jsx'

// מצב סריקת ה-AI: עובד, נכשל או הסתיים
export default function ScanStatus({ scan }) {
  if (!scan) return null
  if (scan.state === 'busy')
    return (
      <div role="status" className="flex items-center gap-3 rounded-lg bg-primary-soft p-md text-on-primary-soft">
        <Icon name="progress_activity" size={22} className="animate-spin" />
        <div className="flex flex-col">
          <span className="text-label-lg">סורק את המסמך באמצעות AI...</span>
          <span className="text-label-md">מזהה שם חנות, תאריך רכישה, פריטים ותקופת אחריות</span>
        </div>
      </div>
    )
  if (scan.state === 'error')
    return (
      <div role="alert" className="flex items-center gap-3 rounded-lg bg-error-container p-md text-on-error-container">
        <Icon name="error" size={22} />
        <span className="text-label-lg">{scan.message}</span>
      </div>
    )
  return (
    <div role="status" className="flex items-start gap-3 rounded-lg bg-primary-soft p-md text-on-primary-soft">
      <Icon name="auto_awesome" size={22} />
      <div className="flex flex-col gap-xs">
        <span className="text-label-lg">{scan.title}</span>
        <span className="text-body-md">{scan.message}</span>
      </div>
    </div>
  )
}
