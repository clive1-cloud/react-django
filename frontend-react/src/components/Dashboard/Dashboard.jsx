/* =====================================================================
   Dashboard.jsx  -- the page only logged-in users can see (route /dashboard)
   ---------------------------------------------------------------------
   WHAT IT DOES
     1. On load: calls GET /api/v1/protected-view/ to check the login.
     2. On submit: sends the ticker to POST /api/v1/predict/.
     3. Shows the 4 charts Django returns (price, 100-day MA, 200-day MA,
        actual vs predicted) and the model scores (MSE, RMSE, R²), or an
        error message in red if the request fails.

   PROTECTION
     - Browser side: App.jsx wraps it in <PrivateRoute>, which redirects
       to /login when isLoggedIn is false.
     - Server side: Django guards protected-view with IsAuthenticated
       (accounts/views.py -> ProtectedView).

   axioInstance.js adds the "Authorization: Bearer <token>" header, and on
   a 401 it refreshes the token and repeats the request.

   TO REUSE THIS FORM PATTERN
     1. Make three states: the input value, error and loading
        (plus one state per result you want to show).
     2. In handleSubmit: clear the error, set loading to true, send.
     3. Success goes in try, failure in catch, clean-up in finally.
     4. Change the URL, the data sent and the input fields.
   ===================================================================== */
import React, { useEffect, useState } from 'react'
import axioInstance from '../../axioInstance'

const Dashboard = () => {
  // Token saved in the browser at login.
  const accessToken = localStorage.getItem('accessToken')

  // useState gives [current value, function that changes it].
  // Calling the function makes React redraw the page.
  const [ticker, setTicker] = useState('')        // text in the input
  const [error, setError] = useState('')          // message shown in red
  const [loading, setLoading] = useState(false)   // true while waiting
  // Results from POST /predict/. undefined until the first search, so the
  // results block below stays hidden until then.
  const [plot, setPlot] = useState()              // URL: closing price chart
  const [ma100, setMA100] = useState()            // URL: 100-day moving average chart
  const [ma200, setMA200] = useState()            // URL: 100 + 200-day moving average chart
  const [prediction, setPrediction] = useState()  // URL: actual vs predicted chart
  const [mse, setMSE] = useState()                // mean squared error (dollars²)
  const [rmse, setRMSE] = useState()              // root mean squared error (dollars)
  const [r2, setR2] = useState()                  // R²: 1.0 = perfect fit


  // The empty [] at the end means: run once, when the page first appears.
  // (In development, React StrictMode may run it twice. That is normal.)
  useEffect(() => {
    const fetchProtectedData = async () => {
      try {
        // Short URL: axioInstance adds its baseURL to the front.
        await axioInstance.get('/protected-view/', {
          // Redundant: axioInstance already adds this header.
          headers: { Authorization: `Bearer ${accessToken}` },
        })
      } catch (error) {
        console.error('Error fetching data:', error)
      }
    }
    fetchProtectedData()
  }, [])

  // Runs when the form is submitted (button click or Enter key).
  const handleSubmit = async (e) => {
    e.preventDefault()    // stop the browser from reloading the page
    setError('')          // clear the message from the last search
    setLoading(true)      // disable the button

    try {
      // "await" waits for Django's reply.
      // trim() removes outer spaces; toUpperCase() makes nvda -> NVDA.
      const response = await axioInstance.post('/predict/', {
        ticker: ticker.trim().toUpperCase(),
      })
      // Only reached on success (status 200-299).
      // response.data (api/views.py, Step 11) =
      //   {status, plot_img, plot_100_dma, plot_200_dma, plot_prediction,
      //    mse, rmse, r2}
      // The plot_* values are paths such as "/media/GOOG_plot.png".
      console.log(response.data)   // debug; remove later

      // Paths are relative to Django, not to Vite (port 5173), so put the
      // Django address in front. VITE_BACKEND_ROOT is set in
      // frontend-react/.env, e.g. VITE_BACKEND_ROOT=http://127.0.0.1:8000
      // (no slash at the end, because the paths start with one).
      const backendRoot = import.meta.env.VITE_BACKEND_ROOT
      const plotUrl = `${backendRoot}${response.data.plot_img}`
      const ma100url = `${backendRoot}${response.data.plot_100_dma}`
      const ma200url = `${backendRoot}${response.data.plot_200_dma}`
      const predictionurl = `${backendRoot}${response.data.plot_prediction}`

      // Saving the results in state makes React redraw and show them.
      setPlot  (plotUrl);
      setMA100 (ma100url)
      setMA200 (ma200url)
      setPrediction(predictionurl)
      setMSE(response.data.mse)
      setRMSE(response.data.rmse)
      setR2(response.data.r2)

      // Django sends errors with a 4xx status, which goes to catch, so this
      // check is only a safety net for a 200 reply that has an error key.
      if(response.data.error){
        setError(response.data.error )
      }
      
       } catch (error) {
      // axios jumps here for 400, 404, 500 or no connection.
      console.error('There was an error making the API request', error)

      // error.response.data is the JSON Django sent back.
      // ?. avoids a crash if there was no reply (e.g. server is off).
      // || uses the second message when the first one is missing.
      setError(
        error.response?.data?.error || 'Something went wrong. Please try again.'
      )
    } finally {
      // Always runs, success or failure, so the button works again.
      setLoading(false)
    }
  }

  return (
    // Bootstrap grid: container > row > column.
    // col-md-6 = half the width on medium screens and larger.
    <div className='text-light container'>
      <div className='row'>
        <div className='col-md-6'>
          {/* onSubmit goes on the form only. Adding onClick to the button
              as well would send the request twice. */}
          <form onSubmit={handleSubmit}>
            {/* Controlled input: React state holds the text.
                value shows it, onChange updates it on every key press. */}
            <input
              type='text'
              className='form-control'
              placeholder='Enter Stock Ticker'
              value={ticker}
              onChange={(e) => setTicker(e.target.value)}
              required
            />

            {/* condition && <tag>  = show the tag only if there is an error */}
            <small>{error && <div className='text-danger'>{error}</div>}</small>

            {/* condition ? A : B  = show A if true, otherwise B */}
            <button type='submit' className='btn btn-info mt-3' disabled={loading}>
              {loading ? 'Loading...' : 'See prediction'}
            </button>
          </form>
          {/* Results: shown only after a successful search, because
              prediction is undefined until then.
              NOTE: the <img> tags have no alt text; add e.g.
              alt='Closing price chart' for screen readers. */}
          {prediction && (

            <div className="prediction mt-5">
            <div className='p-5'>
              {
                plot && (
                  <img src={plot}style={{ maxWidth: '100%'}}/>
                )
              }
            </div>
            <div className='p-5'>
              {
                ma100 && (
                  <img src={ma100}style={{ maxWidth: '100%'}}/>
                )
              }
            </div>

            <div className='p-5'>
              {
                ma200 && (
                  <img src={ma200}style={{ maxWidth: '100%'}}/>
                )
              }
            </div>

             <div className='p-5'>
              {
                prediction && (
                  <img src={prediction}style={{ maxWidth: '100%'}}/>
                )
              }
            </div>

            {/* Model scores from api/views.py, Step 10 */}
            <div className="text-light p-3">
              <h4>Model Evaluation</h4>
              <p>Mean Squared Error (MSE): {mse}</p>
              <p>Root Mean Squared Error (RMSE): {rmse}</p>
              <p>R-Squared(R2): {r2}</p>

            </div>

          </div>

          )}
          
        </div>
      </div>
    </div>
  )
}

export default Dashboard