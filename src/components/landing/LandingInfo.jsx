import { Link } from 'react-router-dom'
import Icon from '../Icon.jsx'
import { t } from '../../lib/i18n.js'

const BASICS = [
  { icon: 'payments', title: '₪0 לחודש', text: 'המסלול החינמי מיועד לעד 15 מוצרים ומסמכים. לא צריך כרטיס אשראי.' },
  { icon: 'lock', title: 'רק אתם רואים', text: 'הקבצים נשמרים בתיקייה פרטית בענן, וכל חשבון רואה רק את המסמכים שלו.' },
  { icon: 'devices', title: 'בכל מכשיר', text: 'נפתח בדפדפן, במחשב ובטלפון. אין מה להתקין.' },
]

export function LandingBasics() {
  return (
    <section className="bg-inverse-surface text-inverse-on-surface">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-xl px-page py-section lg:gap-16 lg:py-24">
        <h2 className="text-balance font-heading text-display-lg-mobile lg:text-display-md">{t('מוכן לשימוש מהיום הראשון')}</h2>
        <ul className="grid gap-xl md:grid-cols-3 lg:gap-16">
          {BASICS.map((b) => (
            <li key={b.title} className="flex flex-col gap-sm">
              <Icon name={b.icon} size={44} className="mb-sm text-inverse-primary" />
              <h3 className="font-heading text-headline-lg">{t(b.title)}</h3>
              <p className="text-pretty text-lead">{t(b.text)}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const QUESTIONS = [
  { q: 'מה אפשר לשמור?', a: 'קבלות, תעודות אחריות, פוליסות ביטוח, חשבוניות תיקון והוראות הפעלה, של מוצרי חשמל, אלקטרוניקה ורהיטים. אפשר להעלות תמונה או PDF.' },
  { q: 'ומה אם הסריקה טועה?', a: 'הפרטים מופיעים בטופס לפני השמירה, ואפשר לתקן כל שדה. אפשר גם למלא הכל ידנית, בלי סריקה.' },
  { q: 'איך מקבלים תזכורות?', a: 'התזכורות מופיעות בתוך האתר: בלוח הבקרה ובעמוד התזכורות, ונשלח גם מייל לפני שהאחריות או הביטוח מסתיימים. אתם בוחרים כמה ימים מראש, ואפשר לכבות את המיילים. התראות לטלפון יתווספו בהמשך.' },
  { q: 'מה קורה לתמונה שסורקים?', a: 'היא נשמרת בתיקייה הפרטית שלכם. כדי לקרוא את הפרטים היא נשלחת ל־Gemini, שירות ה־AI של Google.' },
  { q: 'צריך להתקין אפליקציה?', a: 'לא. DocuHome הוא אתר, והוא עובד בדפדפן של הטלפון ושל המחשב.' },
]

export function LandingFaq() {
  return (
    <section id="faq" className="mx-auto grid max-w-[1240px] gap-lg px-page py-section lg:grid-cols-[5fr_7fr] lg:gap-20 lg:py-24">
      <h2 className="font-heading text-display-lg-mobile text-on-surface lg:text-display-md">{t('שאלות נפוצות')}</h2>
      <div className="border-t border-outline-variant">
        {QUESTIONS.map(({ q, a }) => (
          <details key={q} className="landing-faq border-b border-outline-variant">
            <summary className="flex cursor-pointer items-center justify-between gap-md py-lg font-heading text-headline-sm text-on-surface hover:text-primary">
              {t(q)}
              <Icon name="expand_more" size={26} className="text-primary transition-transform duration-enter" />
            </summary>
            <p className="max-w-[60ch] text-pretty pb-lg text-body-lg text-on-surface-variant">{t(a)}</p>
          </details>
        ))}
      </div>
    </section>
  )
}

export function LandingEnd() {
  return (
    <>
      <section className="landing-end bg-primary text-on-primary">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start gap-xl px-page py-16 lg:flex-row lg:items-end lg:justify-between lg:py-28">
          <h2 className="text-balance font-heading text-display-xl">
            {t('קניתם משהו לבית?')}
            <br />
            {t('שמרו כאן את הקבלה.')}
          </h2>
          <Link
            to="/login"
            state={{ signup: true }}
            className="inline-flex min-h-[56px] shrink-0 items-center rounded-md bg-on-primary px-xl text-title-md text-primary transition-transform duration-state hover:-translate-y-0.5"
          >
            {t('פתיחת חשבון בחינם')}
          </Link>
        </div>
      </section>
      <footer className="bg-background">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-md px-page py-xl text-body-md text-on-surface-variant">
          <span>{t('DocuHome, פרויקט בקורס Vibe Coding')}</span>
          <nav aria-label={t('קישורים בתחתית')} className="flex gap-lg">
            <a href="#film" className="py-3 hover:text-on-surface">{t('הסרטון')}</a>
            <a href="#faq" className="py-3 hover:text-on-surface">{t('שאלות')}</a>
            <Link to="/login" className="py-3 hover:text-on-surface">{t('כניסה לחשבון')}</Link>
          </nav>
        </div>
      </footer>
    </>
  )
}
