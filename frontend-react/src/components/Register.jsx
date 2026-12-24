/* =====================================================================
   REGISTER COMPONENT (reusable sign-up form)
   React + Axios + Bootstrap, talking to a Django REST API.

   To reuse in another project, change only:
     1. API_URL (section 2)
     2. The field names in userData (they must match your Django serializer)

   How it connects to the backend:
     POST /api/v1/register/  ->  api/urls.py  ->  accounts/views.py RegisterView
       ->  accounts/serializers.py UserSerializer (validates, hashes password)
     201 Created  -> success message
     400 Bad Request -> {field: [messages]} shown under each input
   It is wrapped in <PublicRoute> in App.jsx (logged-in users are redirected).
   After registering, the user still has to log in on /login to get tokens.
   ===================================================================== */


/* ---------------------------------------------------------------------
   1. IMPORTS
   --------------------------------------------------------------------- */

// React: the library that builds the page.
// useState: lets the component "remember" values (what the user typed,
// error messages, loading status) and refresh the screen when they change.
import React, { useState } from 'react'

// axios: a tool for talking to a server (sending data, getting answers back).
import axios from 'axios'


/* ---------------------------------------------------------------------
   2. SETTINGS
   --------------------------------------------------------------------- */

// The address of your backend's register endpoint.
// Kept in one place so you only change it once per project.
const API_URL = 'http://127.0.0.1:8000/api/v1/register/'


/* ---------------------------------------------------------------------
   3. THE COMPONENT
   A component is a reusable piece of the page. This one is the sign-up form.
   --------------------------------------------------------------------- */
const Register = () => {

  /* -------------------------------------------------------------------
     3a. STATE (the component's memory)
     Each line gives back two things:
       - the current value        (e.g. username)
       - a function to change it  (e.g. setUsername)
     ------------------------------------------------------------------- */

  // What the user types into each box
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Problems reported by the server, e.g.
  // { username: ['already exists'], password: ['too short'] }
  const [errors, setErrors] = useState({})

  // true after a successful registration (shows the green message)
  const [success, setSuccess] = useState(false)

  // true while waiting for the server (shows the spinner, disables the button)
  const [loading, setLoading] = useState(false)


  /* -------------------------------------------------------------------
     3b. FUNCTION: handleRegistration
     Runs when the user clicks Register (or presses Enter in the form).

     What it achieves:
       1. Stops the page from refreshing
       2. Resets old messages and turns on the loading spinner
       3. Sends the typed data to the server
       4. Shows a success message, or the server's warnings
       5. Turns the spinner off, whatever happened

     "async" lets us use "await", which means "pause here until the
     server replies, then continue".
     ------------------------------------------------------------------- */
  const handleRegistration = async (e) => {

    // A form normally refreshes the whole page when submitted.
    // preventDefault() stops that so our code can handle things instead.
    e.preventDefault()

    // Start fresh: show the spinner and clear messages from any earlier try
    setLoading(true)
    setSuccess(false)
    setErrors({})

    // Bundle what the user typed into one object.
    // The names on the left must match what your Django serializer expects.
    const userData = { username, email, password }

    try {
      // Send the data to the server and wait for its answer
      const response = await axios.post(API_URL, userData)
      console.log('response.data ===>', response.data)

      // It worked: show the green message and empty the form
      setSuccess(true)
      setUsername('')
      setEmail('')
      setPassword('')

    } catch (error) {
      // The server refused (for example status 400 "Bad Request").
      // error.response.data holds the server's list of problems.
      // "?." means "only read this if it exists". If the server is off,
      // there is no response, so we show a general message instead of crashing.
      setErrors(error.response?.data || { general: 'Cannot reach the server. Please try again.' })
      console.error('Registration error:', error.response?.data || error.message)

    } finally {
      // "finally" runs whether it worked or failed,
      // so the spinner always turns off.
      setLoading(false)
    }
  }


  /* -------------------------------------------------------------------
     3c. THE SCREEN (what the user actually sees)
     "container", "row", "col-md-6", "form-control", "btn" etc. are
     Bootstrap classes that handle layout and styling.
     ------------------------------------------------------------------- */
  return (
    <div className='container'>
      <div className='row justify-content-center'>
        <div className='col-md-6 bg-light-dark p-5 rounded'>

          {/* Heading */}
          <h3 className='text-light text-center mb-4'>Create an Account</h3>

          {/* When the form is submitted, run handleRegistration */}
          <form onSubmit={handleRegistration}>

            {/* USERNAME
                value={username}  -> the box always shows what is in memory.
                onChange          -> on every keystroke, save the new text.
                Together they keep the screen and the memory in sync.
                The <small> line shows the server's warning, if there is one. */}
            <div className='mb-3'>
              <input
                type='text'
                className='form-control'
                placeholder='Username'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
              <small>{errors.username && <div className='text-danger'>{errors.username}</div>}</small>
            </div>

            {/* EMAIL
                type='email' makes the browser check the email format. */}
            <div className='mb-3'>
              <input
                type='email'
                className='form-control'
                placeholder='Email address'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <small>{errors.email && <div className='text-danger'>{errors.email}</div>}</small>
            </div>

            {/* PASSWORD
                type='password' hides the characters as dots. */}
            <div className='mb-5'>
              <input
                type='password'
                className='form-control'
                placeholder='Set Password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <small>{errors.password && <div className='text-danger'>{errors.password}</div>}</small>
            </div>

            {/* GENERAL ERROR: shown when the server can't be reached */}
            {errors.general && <div className='alert alert-danger'>{errors.general}</div>}

            {/* SUCCESS MESSAGE: only appears after a successful sign-up */}
            {success && <div className='alert alert-success'>Registration successful</div>}

            {/* SUBMIT BUTTON
                While loading: disabled (no double clicks) and shows a spinner.
                Otherwise: a normal Register button.
                "spinner-border" is built into Bootstrap. */}
            <button type='submit' className='btn btn-info d-block mx-auto' disabled={loading}>
              {loading ? (
                <>
                  <span className='spinner-border spinner-border-sm me-2'></span>
                  Please wait...
                </>
              ) : (
                'Register'
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
  )
}


/* ---------------------------------------------------------------------
   4. EXPORT
   Lets other files import this component, e.g. inside your <Routes>:
   <Route path='/register' element={<Register />} />
   --------------------------------------------------------------------- */
export default Register