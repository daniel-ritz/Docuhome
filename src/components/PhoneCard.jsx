import Card from './Card.jsx'
import Icon from './Icon.jsx'
import { t } from '../lib/i18n.js'

// המסגרת של הדפים שנפתחים בטלפון אחרי סריקת QR
export default function PhoneCard({ icon, title, subtitle, children }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-5 text-on-background">
      <Card className="flex w-full max-w-sm flex-col gap-5 p-lg text-center">
        <Icon name={icon} size={48} className="mx-auto text-primary" />
        <div className="flex flex-col gap-xs">
          <h1 className="font-heading text-headline-md text-on-surface">{title}</h1>
          <p className="text-body-md text-on-surface-variant">{subtitle}</p>
        </div>
        {children}
      </Card>
    </main>
  )
}

export function PhoneMessage({ message }) {
  return (
    <p role="alert" className={`min-h-[16px] text-label-md ${message?.ok ? 'text-primary' : 'text-error'}`}>
      {message?.text}
    </p>
  )
}

export const ExpiredCode = () => (
  <PhoneCard icon="qr_code_scanner" title={t('צריך לסרוק את הקוד')} subtitle={t('פתחו את DocuHome במחשב וסרקו את ה-QR שמופיע שם.')} />
)
