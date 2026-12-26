export default function Card({ as: Tag = 'section', className = '', children }) {
  return <Tag className={`rounded-xl border border-outline-variant bg-surface ${className}`}>{children}</Tag>
}

export function IconBadge({ children, className = 'h-12 w-12 rounded-full' }) {
  return (
    <div className={`flex shrink-0 items-center justify-center bg-primary-soft text-on-primary-soft ${className}`}>
      {children}
    </div>
  )
}
