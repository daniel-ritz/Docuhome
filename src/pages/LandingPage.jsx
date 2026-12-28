import { useEffect } from 'react'
import LandingFeatures from '../components/landing/LandingFeatures.jsx'
import LandingFilm from '../components/landing/LandingFilm.jsx'
import LandingHeader from '../components/landing/LandingHeader.jsx'
import LandingHero from '../components/landing/LandingHero.jsx'
import { LandingBasics, LandingEnd, LandingFaq } from '../components/landing/LandingInfo.jsx'
import ScanDemo from '../components/landing/ScanDemo.jsx'

// דף הנחיתה: מסביר מה האתר עושה למי שעוד לא נרשם. לא נוגע בחשבון ובנתונים.
export default function LandingPage() {
  useEffect(() => {
    const previous = document.title
    document.title = 'DocuHome: כל מסמכי הבית במקום אחד'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <div className="landing bg-background">
      <LandingHeader />
      <main>
        <LandingHero />
        <LandingFilm />
        <ScanDemo />
        <LandingFeatures />
        <LandingBasics />
        <LandingFaq />
      </main>
      <LandingEnd />
    </div>
  )
}
