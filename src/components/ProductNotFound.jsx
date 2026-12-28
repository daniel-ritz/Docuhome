import Button from './Button.jsx'
import Card, { IconBadge } from './Card.jsx'
import Icon from './Icon.jsx'
import { t } from '../lib/i18n.js'

export default function ProductNotFound() {
  return (
    <Card className="flex flex-col items-center gap-md p-lg py-section text-center">
      <IconBadge className="h-16 w-16 rounded-full">
        <Icon name="search_off" size={28} />
      </IconBadge>
      <div className="flex flex-col gap-xs">
        <h1 className="font-heading text-headline-md text-on-surface">{t('המוצר לא נמצא')}</h1>
        <p className="text-body-md text-on-surface-variant">{t('אולי הוא נמחק, או שהקישור לא מלא.')}</p>
      </div>
      <Button to="/">{t('חזרה ללוח הבקרה')}</Button>
    </Card>
  )
}
