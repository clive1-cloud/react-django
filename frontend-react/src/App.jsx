/* =====================================================================
   App.jsx  -- the ROOT COMPONENT: wires every other component together
   ---------------------------------------------------------------------
   Component tree (outer wraps inner):

     <AuthProvider>          shares isLoggedIn / setIsLoggedIn with everyone
       <BrowserRouter>       enables page switching without reloading
         <Header/>           always visible (top bar, login/logout buttons)
         <Routes>            shows ONE page depending on the URL
           /           -> <Main/>                         (anyone)
           /register   -> <PublicRoute><Register/>        (only logged-out users)
           /login      -> <PublicRoute><Login/>           (only logged-out users)
           /dashboard  -> <PrivateRoute><Dashboard/>      (only logged-in users)
         <Footer/>           always visible
       </BrowserRouter>
     </AuthProvider>

   Why this order?
   - AuthProvider is outermost so that Header, the route guards and the
     pages can all read the login state with useContext(AuthContext).
   - Header must be inside BrowserRouter because it uses <Link> and
     useNavigate(), which only work inside a router.
   ===================================================================== */

import { useState } from 'react'   // not used in this file; safe to remove

import './assets/css/style.css'    // global custom styles (dark background, flex layout)
import Main from './components/Main'
import {BrowserRouter, Routes, Route } from "react-router-dom"
import Register from './components/Register'
import Header from './components/Header'
import Footer from './components/Footer'
import Login from './components/Login'
import AuthProvider from './AuthProvider'
import Dashboard from './components/Dashboard/Dashboard'
import PrivateRoute from './PrivateRoute'
import PublicRoute from './PublicRoute'

function App() {

  return (
    <>
    <AuthProvider>
    <BrowserRouter>
          <Header/>

            <Routes>
              {/* Home page: visible to everyone */}
              <Route path='/' element={ <Main/>}/>
              {/* PublicRoute: if already logged in, redirect to /dashboard */}
              <Route path='/register' element={<PublicRoute><Register/></PublicRoute>}/>
              <Route path='/login' element={<PublicRoute><Login/></PublicRoute>}/>
              {/* PrivateRoute: if NOT logged in, redirect to /login */}
              <Route path='/dashboard' element={<PrivateRoute><Dashboard/></PrivateRoute>}></Route>

            </Routes>
          <Footer/>
    </BrowserRouter>

    </AuthProvider>


     {/* This code sets up the pages of your website.
    BrowserRouter is like the app's GPS: it tracks which web address you're on, so pages can switch without reloading the whole site.
    Routes is the list of all your pages. It checks the address and picks the page that matches.
    Route says: "If someone goes to the home page ('/'), show the Main page."
    The empty tag <></> is just a plain box that holds everything together and doesn't show on the page. */}


    </>
  )
}

export default App
