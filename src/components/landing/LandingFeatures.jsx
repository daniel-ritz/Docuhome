import Icon from '../Icon.jsx'
import { t } from '../../lib/i18n.js'

// ציר זמן: start ו-width באחוזים מרוחב הפס. הקו של "היום" עומד על 50%.
const WARRANTIES = [
  { name: 'מקרר 4 דלתות', text: 'בתוקף', start: 36, width: 50, bar: 'bg-success', tone: 'text-success' },
  { name: 'מכונת כביסה', text: 'נגמרת בעוד 20 ימים', start: 18, width: 34, bar: 'bg-warning', tone: 'text-warning' },
  { name: 'ספה תלת מושבית', text: 'פגה', start: 8, width: 36, bar: 'bg-error', tone: 'text-error' },
  { name: 'מדיח כלים', text: 'בתוקף', start: 44, width: 34, bar: 'bg-success', tone: 'text-success' },
]

function TimelineArt() {
  return (
    <div className="relative flex w-full flex-col gap-lg">
      {WARRANTIES.map((w) => (
        <div key={w.name} className="flex flex-col gap-sm">
          <div className="flex justify-between gap-sm text-title-md">
            <span className="text-on-surface">{t(w.name)}</span>
            <span className={w.tone}>{t(w.text)}</span>
          </div>
          <div className="relative h-3 rounded-full bg-surface-container-high">
            <span className={`absolute inset-y-0 rounded-full ${w.bar}`} style={{ insetInlineStart: `${w.start}%`, width: `${w.width}%` }} />
            <span className="absolute -inset-y-1.5 start-1/2 w-0.5 bg-on-surface" />
          </div>
        </div>
      ))}
      <span className="-mt-sm text-center text-label-md text-on-surface">{t('היום')}</span>
    </div>
  )
}

const FOLDER = [
  { icon: 'receipt_long', title: 'קבלה', text: '₪5,200, חשמל הבית' },
  { icon: 'verified', title: 'תעודת אחריות', text: 'שלוש שנים, יבואן רשמי' },
  { icon: 'shield', title: 'ביטוח', text: 'פוליסת תכולת דירה' },
  { icon: 'build', title: 'תיקון', text: 'הוחלף מדחס, ₪0 באחריות' },
  { icon: 'call', title: 'טכנאי', text: '03-555-0142', ltr: true },
]

function FolderArt() {
  return (
    <ul className="flex w-full flex-col">
      {FOLDER.map((row) => (
        <li key={row.title} className="flex items-center gap-md border-b border-outline-variant py-3 last:border-0">
          <Icon name={row.icon} size={26} className="text-primary" />
          <span className="w-24 shrink-0 text-body-md text-on-surface-variant">{t(row.title)}</span>
          <span className="min-w-0 text-title-md tabular-nums text-on-surface" dir={row.ltr ? 'ltr' : undefined}>
            {t(row.text)}
          </span>
        </li>
      ))}
    </ul>
  )
}

function PhoneArt() {
  return (
    <div className="flex w-full items-end justify-center" aria-hidden="true">
      {/* המחשב */}
      <div className="w-[68%] max-w-[360px]">
        <div className="rounded-lg border-4 border-surface-container-highest bg-surface p-md">
          <p className="text-label-md text-on-surface-variant">{t('קבלה חדשה מהטלפון')}</p>
          <div className="mt-3 flex gap-3">
            <div className="landing-receipt flex h-32 w-24 shrink-0 flex-col gap-sm bg-paper p-3">
              <span className="h-2 w-2/3 self-center rounded-full bg-on-paper" />
              {[100, 70, 90, 50].map((w) => (
                <span key={w} className="h-1.5 rounded-full bg-outline opacity-50" style={{ width: `${w}%` }} />
              ))}
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-sm">
              {[0, 1, 2].map((i) => (
                <span key={i} className="h-8 rounded-sm bg-surface-container-high" />
              ))}
            </div>
          </div>
        </div>
        <div className="mx-auto h-5 w-16 bg-surface-container-high" />
        <div className="mx-auto h-1.5 w-32 rounded-full bg-surface-container-highest" />
      </div>
      {/* הטלפון */}
      <div className="relative z-10 -ms-8 w-28 shrink-0 rounded-xl border-4 border-outline bg-background p-sm pb-3">
        <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-lg bg-primary-soft">
          <div className="landing-receipt flex h-28 w-16 -rotate-6 flex-col gap-1.5 bg-paper p-sm">
            {[60, 100, 70, 90, 50].map((w) => (
              <span key={w} className="h-1 rounded-full bg-outline opacity-60" style={{ width: `${w}%` }} />
            ))}
          </div>
        </div>
        <div className="mx-auto mt-sm h-7 w-7 rounded-full border-4 border-on-surface" />
      </div>
    </div>
  )
}

const FEATURES = [
  {
    title: 'רואים מראש איזו אחריות נגמרת',
    text: 'ציר זמן אחד לכל המוצרים, ועמוד תזכורות שמרכז את מה שפג בקרוב. אתם בוחרים כמה ימים מראש.',
    Art: TimelineArt,
  },
  {
    title: 'לכל מוצר יש תיק משלו',
    text: 'הקבלה, האחריות, הביטוח, התיקונים והטלפון של הטכנאי יושבים יחד. כשמשהו נשבר, פותחים עמוד אחד.',
    Art: FolderArt,
  },
  {
    title: 'מצלמים בטלפון, וזה מופיע במחשב',
    text: 'סורקים קוד עם מצלמת הטלפון, מצלמים את הנייר, והתמונה מגיעה ישר למסך שפתוח מולכם.',
    Art: PhoneArt,
  },
]

export default function LandingFeatures() {
  return (
    <section id="features" className="mx-auto flex max-w-[1240px] flex-col gap-16 px-page py-section lg:gap-28 lg:py-28">
      {FEATURES.map(({ title, text, Art }, i) => (
        <div key={title} className="grid items-center gap-lg lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div className={`flex flex-col gap-md ${i % 2 ? 'lg:order-2' : ''}`}>
            <h2 className="text-balance font-heading text-display-lg-mobile text-on-surface lg:text-display-md">{t(title)}</h2>
            <p className="text-pretty text-lead text-on-surface-variant">{t(text)}</p>
          </div>
          <div className={`landing-panel landing-reveal flex min-h-[320px] min-w-0 items-center rounded-xl p-lg sm:p-section lg:min-h-[420px] lg:p-14 ${i % 2 ? 'lg:order-1' : ''}`}>
            <Art />
          </div>
        </div>
      ))}
    </section>
  )
}
