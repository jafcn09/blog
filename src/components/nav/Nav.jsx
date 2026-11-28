import React, { useState, useEffect } from 'react'
import './nav.css'
import { AiOutlineHome } from 'react-icons/ai'
import { AiOutlineUser } from 'react-icons/ai'
import { RiServiceLine } from 'react-icons/ri'
import { BiMessageSquareDetail } from 'react-icons/bi'
import { FaToolbox } from 'react-icons/fa'
import ThemeLangControls from '../common/ThemeLangControls'

const Nav = () => {
  const [activeNav, setActiveNav] = useState('#header')
  const [hideNav, setHideNav] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      const footer = document.querySelector('footer')
      if (footer) {
        const footerRect = footer.getBoundingClientRect()
        // Si el footer está visible en la pantalla, ocultar el nav
        setHideNav(footerRect.top < window.innerHeight)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav className={`nav ${hideNav ? 'nav--hidden' : ''}`}>
      <div className="nav__links">
        <a
          href="#header"
          onClick={() => setActiveNav('#header')}
          className={activeNav === '#header' ? 'nav__link active' : 'nav__link'}
          title="Home"
        >
          <AiOutlineHome/>
        </a>
        <a
          href="#about"
          onClick={() => setActiveNav('#about')}
          className={activeNav === '#about' ? 'nav__link active' : 'nav__link'}
          title="About"
        >
          <AiOutlineUser/>
        </a>
        <a
          href="#experience"
          onClick={() => setActiveNav('#experience')}
          className={activeNav === '#experience' ? 'nav__link active' : 'nav__link'}
          title="Experience"
        >
          <RiServiceLine/>
        </a>
        <a
          href="#portfolio"
          onClick={() => setActiveNav('#portfolio')}
          className={activeNav === '#portfolio' ? 'nav__link active' : 'nav__link'}
          title="Portfolio"
        >
          <FaToolbox/>
        </a>
        <a
          href="#contact"
          onClick={() => setActiveNav('#contact')}
          className={activeNav === '#contact' ? 'nav__link active' : 'nav__link'}
          title="Contact"
        >
          <BiMessageSquareDetail/>
        </a>
      </div>

      <div className="nav__controls">
        <ThemeLangControls prefix='nav' />
      </div>
    </nav>
  )
}

export default Nav