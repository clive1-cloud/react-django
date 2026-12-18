import { useState } from 'react'

import './assets/css/style.css'
import Main from './components/Main'
import {BrowserRouter, Routes, Route } from "react-router-dom"
import Register from './components/Register'
import Header from './components/Header'
import Footer from './components/Footer'
import Login from './components/Login'
import AuthProvider from './AuthProvider'



function App() {

  return (
    <>
    <AuthProvider>
    <BrowserRouter>
          <Header/>
          
            <Routes>
              <Route path='/' element={ <Main/>}/>
              <Route path='/register' element={<Register/>}/>
              <Route path='/login' element={<Login/>}/>

                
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
