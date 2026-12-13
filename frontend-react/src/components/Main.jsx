import React from 'react'
import Button from './Button'; 
import Header from './Header';
import Footer from './Footer';

const Main = () => {
  return (
    <>
    <Header/>
   <div className='container'>
      <div className='p-5 text-center bg-light-dark rounded'>
        <h1 className="text-light">Stock prediction portal</h1>
        <p className='text-light lead'>This stock prediction application utilizes machine learning techniques, specifically employing Keras, and lstm model integrated within the framework. it forecasts future stock prices by analyzing 100-day and 200-day moving averages, essential indicators widely used stock analysis to inform trading and investment</p>
          <Button text='login' class="btn-outline"/>

      </div>
    </div>
    <Footer/>
    </>
  )
}

export default Main;
