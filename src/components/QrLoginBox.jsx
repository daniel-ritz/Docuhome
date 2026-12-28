import Icon from './Icon.jsx'
import { useQrLogin } from '../hooks/useQrLogin.js'
import { t } from '../lib/i18n.js'

export default function QrLoginBox({ enabled, onApproved, onError }) {
  const { svg, message } = useQrLogin({ enabled, onApproved, onError })
  return (
    <div className="flex items-center gap-5 rounded-lg bg-primary-soft p-md">
      {svg ? (
        <div
          role="img"
          aria-label={t('קוד QR לכניסה עם הטלפון')}
          className="h-[148px] w-[148px] shrink-0 rounded-md bg-surface p-1.5"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="grid h-[148px] w-[148px] shrink-0 place-items-center rounded-md bg-surface text-outline">
          <Icon name="qr_code_2" size={32} className={message ? '' : 'animate-pulse'} />
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <p className="text-label-lg text-on-primary-soft">{t('כניסה מהירה עם הטלפון')}</p>
        <ol className="flex list-decimal flex-col gap-0.5 ps-md text-label-md text-on-surface-variant">
          <li>{t('פותחים את המצלמה בטלפון')}</li>
          <li>{t('סורקים את הקוד')}</li>
          <li>{t('מאשרים בזיהוי פנים')}</li>
        </ol>
        <p className="text-label-sm text-on-surface-variant" aria-live="polite">
          {message}
        </p>
      </div>
    </div>
  )
}
