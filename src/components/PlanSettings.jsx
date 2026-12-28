import { useToast } from '../context/ToastContext.jsx'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import Icon from './Icon.jsx'
import SettingsSection from './SettingsSection.jsx'
import { t } from '../lib/i18n.js'

const FREE = ['עד 15 מוצרים ומסמכים שמורים', 'תזכורות לפני פקיעת אחריות']
const PREMIUM = [
  'מוצרים, קבלות ופוליסות ללא הגבלה',
  'סריקת קבלות AI אוטומטית ללא הגבלה',
  'שיתוף משפחתי עד 5 בני בית + גיבוי ענן',
]

function Plan({ name, price, badge, features, highlight, children }) {
  return (
    <div
      className={`flex flex-col justify-between gap-5 rounded-xl p-md sm:p-lg ${highlight ? 'border-2 border-primary bg-surface' : 'border border-outline-variant bg-surface-container-low'}`}
    >
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-sm">
          <h3 className="font-heading text-headline-sm">{name}</h3>
          <Badge tone={highlight ? 'soft' : 'neutral'}>{badge}</Badge>
        </div>
        <div className={`font-heading text-headline-lg tabular-nums ${highlight ? 'text-primary' : ''}`}>
          {price} <span className="font-body text-body-md text-on-surface-variant">{t('/ לחודש')}</span>
        </div>
        <ul className="flex flex-col gap-sm text-body-md text-on-surface-variant">
          {features.map((f) => (
            <li key={f} className="flex items-center gap-sm">
              <Icon name="check" size={18} className="text-primary" />
              <span>{t(f)}</span>
            </li>
          ))}
        </ul>
      </div>
      {children}
    </div>
  )
}

export default function PlanSettings() {
  const toast = useToast()
  return (
    <SettingsSection icon="workspace_premium" title={t('מסלול ומנוי')}>
      <div className="grid grid-cols-1 gap-lg md:grid-cols-2">
        <Plan name={t('מסלול חינמי (Free)')} price="₪0" badge={t('המסלול הנוכחי')} features={FREE} />
        <Plan name={t('מסלול פרימיום (Premium)')} price="₪15" badge={t('מומלץ למשפחות')} features={PREMIUM} highlight>
          <Button className="w-full" onClick={() => toast(t('זה מסך הדגמה. אין עדיין תשלום אמיתי'))}>
            {t('שדרוג למסלול פרימיום')}
          </Button>
        </Plan>
      </div>
    </SettingsSection>
  )
}
