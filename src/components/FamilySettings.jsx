import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { initials } from '../lib/products.js'
import Badge from './Badge.jsx'
import { IconBadge } from './Card.jsx'
import SettingsSection from './SettingsSection.jsx'
import { t } from '../lib/i18n.js'

export default function FamilySettings() {
  const { user } = useAuth()
  const { displayName } = useData()
  const name = displayName || t('אני')
  return (
    <SettingsSection
      icon="family_restroom"
      title={t('שיתוף משפחתי')}
      subtitle={t('בהמשך אפשר יהיה להזמין בני משפחה לצפות במסמכי הבית ולהוסיף אליהם.')}
      action={<Badge tone="neutral">{t('בקרוב')}</Badge>}
    >
      <div className="flex items-center justify-between gap-3 rounded-lg border border-outline-variant p-md">
        <div className="flex min-w-0 items-center gap-3">
          <IconBadge className="h-9 w-9 rounded-full text-label-md">{initials(name)}</IconBadge>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-label-lg">{name}</span>
            <span className="truncate text-label-sm text-on-surface-variant">{user?.email}</span>
          </div>
        </div>
        <Badge tone="neutral">{t('מנהל/ת הבית')}</Badge>
      </div>
    </SettingsSection>
  )
}
