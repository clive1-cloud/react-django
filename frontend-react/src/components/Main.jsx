/* =====================================================================
   Main.jsx  -- the home page (route "/")
   ---------------------------------------------------------------------
   A static landing section. It does not talk to Django and has no state.
   It reuses Button.jsx for the "Explore Now" button.

   Note: the Button has no `url` prop yet, so it links nowhere. Give it a
   route from App.jsx, e.g. url="/dashboard", when that page has content.
   `Footer` is imported but not used here (App.jsx already renders it).
   ===================================================================== */
import React from 'react'
import Button from './Button';
import Footer from './Footer';

const Main = () => {
  return (
    <>
   <div className='container'>
      {/* bg-light-dark is a custom class from assets/css/style.css; the rest are Bootstrap */}
      <div className='p-5 text-center bg-light-dark rounded'>
        <h1 className="text-light">Stock prediction portal</h1>
        <p className='text-light lead'>This stock prediction application utilizes machine learning techniques, specifically employing Keras, and lstm model integrated within the framework. it forecasts future stock prices by analyzing 100-day and 200-day moving averages, essential indicators widely used stock analysis to inform trading and investment</p>
          <Button text='Explore Now' class="btn-info"/>

      </div>
    </div>
    </>
  )
}

export default Main;
