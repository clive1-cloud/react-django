/* =====================================================================
   Footer.jsx  -- the bottom bar shown on every page
   ---------------------------------------------------------------------
   Rendered once in App.jsx, after <Routes>, so it stays the same while
   the page in the middle changes. It has no props and no state.

   It sits at the bottom of the window because style.css makes #root a
   vertical flex box and gives .container `flex: 1` (the page content
   grows and pushes the footer down).
   ===================================================================== */
import React from 'react'

const Footer = () => {
  return (

   <>

   <footer className='footer py-3 my-3'>
    <hr className='border-bottom'/>
    <p className='text-light text-center'>&copy; 2026 -built with dedication by Abolagba</p>

   </footer>

   </>
  )
}

export default Footer;
