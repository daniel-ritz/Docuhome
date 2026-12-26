import Card from '../components/Card.jsx'
import NotificationForm from '../components/NotificationForm.jsx'
import PageHeader from '../components/PageHeader.jsx'
import ReminderRow from '../components/ReminderRow.jsx'
import { useData } from '../context/DataContext.jsx'

export default function RemindersPage() {
  const { items } = useData()
  const reminders = items
    .flatMap((product) => [
      { product, endDate: product.warEnd, insurance: false },
      { product, endDate: product.insEnd, insurance: true },
    ])
    .filter((r) => r.endDate)
    .sort((a, b) => a.endDate.localeCompare(b.endDate))

  return (
    <>
      <PageHeader
        title="תזכורות ופקיעת תוקף"
        subtitle="רשימה מסודרת לפי תאריך של תעודות אחריות ופוליסות ביטוח שעומדות לפוג."
      />
      <div className="grid grid-cols-1 items-start gap-lg lg:grid-cols-12 lg:gap-xl">
        <section className="flex min-w-0 flex-col gap-md lg:col-span-8">
          {reminders.map((r) => (
            <ReminderRow key={`${r.product.id}-${r.insurance}`} {...r} />
          ))}
          {!reminders.length && (
            <Card as="div" className="p-xl text-center text-on-surface-variant">
              אין עדיין תאריכי אחריות או ביטוח. הוסיפו מוצר עם תאריך סיום אחריות.
            </Card>
          )}
        </section>
        <NotificationForm />
      </div>
    </>
  )
}
