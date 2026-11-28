import React, { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Preloader from './components/preloader/Preloader'
import Header from './components/header/Header'
import Nav from './components/nav/Nav'
import About from './components/about/About'
import Experience from './components/experience/Experience'
import Portfolio from './components/portfolio/Portfolio'
import Conferences from './components/conferences/Conferences'
import Contact from './components/contact/Contact'
import Footer from './components/footer/Footer'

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
        <Header/>
        <Nav/>
        <About/>
        <Experience/>
        <Portfolio/>
        <Conferences/>
        <Contact/>
        <Footer/>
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