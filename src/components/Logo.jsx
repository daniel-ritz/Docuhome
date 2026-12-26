import Icon from './Icon.jsx'

export default function Logo() {
  return (
    <span className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
        <Icon name="folder_managed" size={22} />
      </span>
      <span className="flex flex-col">
        <span className="font-heading text-headline-sm text-on-surface">DocuHome</span>
        <span className="text-label-sm text-on-surface-variant">ניהול מסמכי הבית</span>
      </span>
    </span>
  )
}
