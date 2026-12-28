import { FaceSettings, PasswordSettings, ProfileSettings } from '../components/AccountSettings.jsx'
import AppearanceSettings from '../components/AppearanceSettings.jsx'
import BackupSettings from '../components/BackupSettings.jsx'
import FamilySettings from '../components/FamilySettings.jsx'
import PageHeader from '../components/PageHeader.jsx'
import PlanSettings from '../components/PlanSettings.jsx'
import { t } from '../lib/i18n.js'

export default function SettingsPage() {
  return (
    <div className="flex max-w-4xl flex-col gap-lg">
      <PageHeader title={t('הגדרות חשבון')} subtitle={t('שפה, תצוגה, פרופיל, סיסמה, כניסה עם זיהוי פנים, גיבוי ומסלול.')} />
      <AppearanceSettings />
      <ProfileSettings />
      <PasswordSettings />
      <FaceSettings />
      <FamilySettings />
      <BackupSettings />
      <PlanSettings />
    </div>
  )
}
