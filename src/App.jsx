import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Preloader from './components/preloader/Preloader'
import Hero from './components/hero/Hero'
import TopBar from './components/topbar/TopBar'
import Stack from './components/stack/Stack'
import FeaturedWork from './components/work/FeaturedWork'
import ProjectArchive from './components/work/ProjectArchive'
import Credentials from './components/credentials/Credentials'
import Contact from './components/contact/Contact'
import Footer from './components/footer/Footer'
import BackToTop from './components/common/BackToTop'
import CookieNotice from './components/cookies/CookieNotice'

const App = () => {
  const { i18n } = useTranslation()

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage
  }, [i18n.resolvedLanguage])

  return (
    <>
      <Preloader />
      <TopBar />
      <Hero />
      <FeaturedWork />
      <Stack />
      <Credentials />
      <ProjectArchive />
      <Contact />
      <Footer />
      <BackToTop />
      <CookieNotice />
    </>
  )
}

export default App
