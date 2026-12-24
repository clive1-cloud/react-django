/* =====================================================================
   main.jsx  -- the ENTRY POINT of the React app
   ---------------------------------------------------------------------
   index.html loads this file with <script type="module" src="/src/main.jsx">.
   It finds the empty <div id="root"> in index.html and tells React to
   draw the <App/> component inside it. Everything you see on screen
   starts from here:

     index.html -> main.jsx -> App.jsx -> (AuthProvider, Router, pages...)
   ===================================================================== */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  // StrictMode only runs in development. It renders components twice and
  // runs effects twice to reveal bugs. That is why you see the Dashboard
  // request logged twice in the console during `npm run dev`.
  <StrictMode>
    <App />
  </StrictMode>,
)
