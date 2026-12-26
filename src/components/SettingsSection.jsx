import Card from './Card.jsx'
import Icon from './Icon.jsx'

export default function SettingsSection({ icon, title, subtitle, action, children }) {
  return (
    <Card className="flex flex-col gap-5 p-md sm:p-lg">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <div className="flex items-center gap-3">
            <Icon name={icon} size={22} className="text-primary" />
            <h2 className="font-heading text-headline-sm text-on-surface">{title}</h2>
          </div>
          {subtitle && <p className="text-body-md text-on-surface-variant">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </Card>
  )
}
