import { FaceSettings, PasswordSettings, ProfileSettings } from '../components/AccountSettings.jsx'
import BackupSettings from '../components/BackupSettings.jsx'
import FamilySettings from '../components/FamilySettings.jsx'
import PageHeader from '../components/PageHeader.jsx'
import PlanSettings from '../components/PlanSettings.jsx'

export default function SettingsPage() {
  return (
    <div className="flex max-w-4xl flex-col gap-lg">
      <PageHeader title="הגדרות חשבון" subtitle="ניהול פרופיל אישי, אבטחה, שיתוף עם בני הבית, גיבוי מסמכים ומסלול מנוי." />
      <ProfileSettings />
      <PasswordSettings />
      <FaceSettings />
      <FamilySettings />
      <BackupSettings />
      <PlanSettings />
    </div>
  )
}
