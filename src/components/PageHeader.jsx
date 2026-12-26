export default function PageHeader({ title, subtitle, actions, className = '' }) {
  return (
    <header className={`flex flex-wrap items-center justify-between gap-md ${className}`}>
      <div className="flex flex-col gap-xs">
        <h1 className="font-heading text-headline-md text-on-surface sm:text-headline-lg">{title}</h1>
        {subtitle && <p className="text-body-md text-on-surface-variant">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  )
}
