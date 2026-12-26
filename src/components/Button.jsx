import { Link } from 'react-router-dom'
import Icon from './Icon.jsx'

const BASE =
  'inline-flex items-center justify-center rounded-md text-label-lg transition-[color,background-color,box-shadow,transform] duration-state active:scale-[0.97] disabled:opacity-60'
const VARIANTS = {
  primary: 'gap-sm px-5 py-2.5 bg-primary text-on-primary btn-glow',
  secondary: 'gap-sm px-md py-2.5 border border-outline-variant bg-surface text-on-surface hover:bg-surface-container',
  soft: 'gap-1.5 px-3.5 py-2 bg-primary-soft text-on-primary-soft hover:bg-secondary-container',
  danger: 'gap-sm px-5 py-2.5 bg-error text-on-error',
  dangerSoft: 'gap-sm px-md py-2.5 bg-error-container text-on-error-container hover:bg-error hover:text-on-error',
}

export const buttonClass = (variant = 'primary', extra = '') => `${BASE} ${VARIANTS[variant]} ${extra}`

// to = קישור לעמוד אחר. בלי to = כפתור רגיל.
export default function Button({ variant, icon, iconSize = 20, iconClass, to, className, children, ...props }) {
  const content = (
    <>
      {icon && <Icon name={icon} size={iconSize} className={iconClass} />}
      <span>{children}</span>
    </>
  )
  if (to)
    return (
      <Link to={to} className={buttonClass(variant, className)} {...props}>
        {content}
      </Link>
    )
  return (
    <button type="button" className={buttonClass(variant, className)} {...props}>
      {content}
    </button>
  )
}
