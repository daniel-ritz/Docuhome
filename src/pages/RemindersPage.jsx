import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import Icon from '../components/Icon.jsx'
import NotificationForm from '../components/NotificationForm.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ReminderRow from '../components/ReminderRow.jsx'
import { useData } from '../context/DataContext.jsx'
import { reminderList } from '../lib/insights.js'
import { t } from '../lib/i18n.js'

const Rows = ({ reminders }) => reminders.map((r) => <ReminderRow key={`${r.product.id}-${r.insurance}`} {...r} />)

function Group({ title, reminders }) {
  if (!reminders.length) return null
  return (
    <div className="flex flex-col gap-3">
      <h2 className="font-heading text-headline-sm text-on-surface">
        {title} <span className="tabular-nums text-on-surface-variant">({reminders.length})</span>
      </h2>
      <Rows reminders={reminders} />
    </div>
  )
}

export default function RemindersPage() {
  const { items, soonDays } = useData()
  const reminders = reminderList(items)
  const soon = reminders.filter((r) => r.days >= 0 && r.days <= soonDays)
  const later = reminders.filter((r) => r.days > soonDays)
  const expired = reminders.filter((r) => r.days < 0).reverse() // מה שפג לאחרונה קודם

  return (
    <>
      <PageHeader title={t('תזכורות')} subtitle={t('כל תאריכי הסיום של אחריות וביטוח. מה שנגמר בקרוב מופיע ראשון.')} />
      <div className="grid grid-cols-1 items-start gap-lg lg:grid-cols-12 lg:gap-xl">
        <section className="flex min-w-0 flex-col gap-lg lg:col-span-8">
          {reminders.length > 0 && !soon.length && (
            <Card as="div" className="flex items-center gap-md p-md sm:p-5">
              <Icon name="verified" size={28} className="text-success" />
              <p className="text-body-lg">{t('אין שום דבר שנגמר ב-{n} הימים הקרובים.', { n: soonDays })}</p>
            </Card>
          )}
          <Group title={t('נגמר בקרוב')} reminders={soon} />
          <Group title={t('בהמשך')} reminders={later} />
          {expired.length > 0 && (
            <details className="group" open={(!soon.length && !later.length) || undefined}>
              <summary className="flex min-h-[44px] w-fit cursor-pointer list-none items-center gap-sm text-on-surface-variant hover:text-on-surface">
                <Icon name="expand_more" className="transition-transform duration-enter group-open:rotate-180" />
                <span className="font-heading text-headline-sm">
                  {t('כבר פג')} <span className="tabular-nums">({expired.length})</span>
                </span>
              </summary>
              <div className="flex flex-col gap-3 pt-sm">
                <Rows reminders={expired} />
              </div>
            </details>
          )}
          {!reminders.length && (
            <Card as="div" className="flex flex-col items-center gap-md p-xl text-center text-on-surface-variant">
              <p>{t('אין עדיין תאריכי אחריות או ביטוח. הוסיפו מוצר עם תאריך סיום אחריות.')}</p>
              <Button to="/add" icon="add">
                {t('הוספת מוצר')}
              </Button>
            </Card>
          )}
        </section>
        <NotificationForm />
      </div>
    </>
  )
}
