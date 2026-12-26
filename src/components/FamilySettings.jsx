import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { initials } from '../lib/products.js'
import Badge from './Badge.jsx'
import Button from './Button.jsx'
import { IconBadge } from './Card.jsx'
import { inputClass } from './Field.jsx'
import SettingsSection from './SettingsSection.jsx'

export default function FamilySettings() {
  const { user } = useAuth()
  const { displayName } = useData()
  const toast = useToast()
  const name = displayName || 'אני'
  return (
    <SettingsSection
      icon="family_restroom"
      title="שיתוף משפחתי"
      subtitle="הזמינו בני משפחה לצפות, להוסיף ולנהל את מסמכי הבית המשותפים."
    >
      <div className="flex flex-wrap gap-3">
        <div className="min-w-[220px] flex-1">
          <input
            type="email"
            aria-label="אימייל של בן משפחה"
            placeholder="הזינו כתובת אימייל להזמנה..."
            className={inputClass()}
          />
        </div>
        <Button variant="soft" icon="person_add" onClick={() => toast('שיתוף משפחתי יגיע בגרסה הבאה')}>
          הזמנת בן משפחה
        </Button>
      </div>
      <div className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant p-md">
        <div className="flex min-w-0 items-center gap-3">
          <IconBadge className="h-9 w-9 rounded-full text-label-md">{initials(name)}</IconBadge>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-label-lg">{name}</span>
            <span className="truncate text-label-sm text-on-surface-variant">{user?.email}</span>
          </div>
        </div>
        <Badge tone="neutral">מנהל/ת הבית</Badge>
      </div>
    </SettingsSection>
  )
}
