import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Preloader from './components/preloader/Preloader'
import Hero from './components/hero/Hero'
import TopBar from './components/topbar/TopBar'
import Stack from './components/stack/Stack'
import FeaturedWork from './components/work/FeaturedWork'
import ProjectArchive from './components/work/ProjectArchive'
import Credentials from './components/credentials/Credentials'
import Contact from './components/contact/Contact'
import Footer from './components/footer/Footer'
import CookieNotice from './components/cookies/CookieNotice'
import VisitCounter from './components/visits/VisitCounter'

const App = () => {
  const { i18n } = useTranslation()

  useEffect(() => {
    document.documentElement.lang = i18n.resolvedLanguage
  }, [i18n.resolvedLanguage])

  useEffect(() => {

    if (import.meta.env.PROD) {
      
      console.log = () => {}
      console.warn = () => {}
      console.error = () => {}
      console.debug = () => {}

  
      const detectDevTools = setInterval(() => {
        const start = performance.now()
        debugger
        const end = performance.now()

        if (end - start > 100) {
          console.clear()
        }
      }, 1000)

      return () => clearInterval(detectDevTools)
    }
  }, [])

  return (
    <>
        <Preloader />
        <TopBar/>
        <Hero/>
        <FeaturedWork/>
        <Stack/>
        <Credentials/>
        <ProjectArchive/>
        <Contact/>
        <Footer/>
        <VisitCounter/>
        <CookieNotice/>
        <ToastContainer
          position="bottom-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark"
        />
    </>
  )
}

export default App