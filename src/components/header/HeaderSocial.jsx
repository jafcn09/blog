import React from 'react'
import {BsLinkedin} from 'react-icons/bs'
import {BsGithub} from 'react-icons/bs'
import {BiCode} from 'react-icons/bi'

const HeaderSocial = () => {
  return (
    <div className='header__socials'>
        <a href="https://www.linkedin.com/in/jafetcanepa/" target="_blank" rel="noreferrer"><BsLinkedin/></a>
        <a href="https://github.com/jafcn09" target="_blank" rel="noreferrer"><BsGithub/></a>
        <a href="https://coderesolutions.com/home" target="_blank" rel="noreferrer"><BiCode/></a>
    </div>
  )
}

export default HeaderSocial