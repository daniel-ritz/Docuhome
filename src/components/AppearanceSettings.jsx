import { setLang, setTheme, useLang, useTheme } from '../lib/appearance.js'
import { t } from '../lib/i18n.js'
import { Label } from './Field.jsx'
import Icon from './Icon.jsx'
import SettingsSection from './SettingsSection.jsx'

// שמות השפות כתובים תמיד בשפה עצמה, כדי שכל אחד ימצא את שלו
const LANGUAGES = [
  { id: 'he', text: 'עברית' },
  { id: 'en', text: 'English' },
]
const THEMES = [
  { id: 'dark', text: 'כהה', icon: 'dark_mode' },
  { id: 'light', text: 'בהיר', icon: 'light_mode' },
]

function Choice({ label, options, value, onChange }) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-col gap-1.5">
      <Label>{label}</Label>
      <div className="grid grid-cols-2 gap-xs rounded-md border border-outline-variant bg-surface-container-low p-xs">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={value === option.id}
            onClick={() => onChange(option.id)}
            className={`flex min-h-[44px] items-center justify-center gap-sm rounded-sm px-md text-label-lg transition-colors duration-state ${value === option.id ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:bg-surface-container'}`}
          >
            {option.icon && <Icon name={option.icon} />}
            {option.text}
          </button>
        ))}
      </div>
    </div>
  )
}

export default function AppearanceSettings() {
  const lang = useLang()
  const theme = useTheme()
  return (
    <SettingsSection icon="palette" title={t('שפה ותצוגה')} subtitle={t('הבחירה נשמרת במכשיר הזה.')}>
      <div className="grid grid-cols-1 gap-md md:grid-cols-2">
        <Choice label={t('שפה')} options={LANGUAGES} value={lang} onChange={setLang} />
        <Choice label={t('מצב תצוגה')} options={THEMES.map((o) => ({ ...o, text: t(o.text) }))} value={theme} onChange={setTheme} />
      </div>
    </SettingsSection>
  )
}
