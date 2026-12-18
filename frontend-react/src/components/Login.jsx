/* =====================================================================
   LOGIN COMPONENT
   What it does: the user types a username and password, the app sends
   them to Django, and if they are correct, Django hands back two tokens
   (access + refresh). The app saves them and sends the user to the home page.
   ===================================================================== */


// React: builds the page.
// useState: lets the component "remember" values and refresh the screen when they change.
import React, { useState } from 'react'

// axios: sends the username and password to the Django server.
import axios from 'axios'

// useNavigate: gives us a function that moves the user to another page
// (like clicking a link, but done by code).
import {useNavigate} from 'react-router-dom'

const Login = () => {

  // ---------- STATE (the component's memory) ----------

  // What the user types into the two boxes
  const [username, setUsername] = useState('')
  const [password, setPassword]  = useState('')

  // true while waiting for the server (used to show the spinner and disable the button)
  const [loading, setLoading] = useState(false)

  // "navigate" is the function that sends the user to another page, e.g. navigate('/')
  const navigate = useNavigate()

  // Holds the warning message to show if login fails
  const [error, setError] = useState('')


  // ---------- THE LOGIN FUNCTION ----------
  // Runs when the user clicks Login or presses Enter in the form.
  // "async" lets us use "await" (pause until the server replies).
  const handleLogin = async (e) =>{

    // Stops the form from refreshing the whole page when submitted
    e.preventDefault();

    // Turn the loading spinner on
    setLoading(true);

    // Bundle the typed username and password into one object.
    // The names must match what SimpleJWT expects: "username" and "password".
    const userData = {username, password}

    // Prints what was typed in the browser console (F12), useful for checking
    console.log('userData===>', userData);

    try{
      // Send the bundle to the Django token endpoint and wait for the answer.
      // If the details are correct, Django replies with:
      // { access: '...', refresh: '...' }
      const response = await axios.post('http://127.0.0.1:8000/api/v1/token/', userData)

      // Save both tokens in the browser's localStorage (a small storage box).
      // They stay there even if the page refreshes or the browser closes.
      // The access token is the short-lived "wristband" used to prove who you are.
      // The refresh token is the long-lived one used to get a new access token later.
      localStorage.setItem('accessToken', response.data.access)
      localStorage.setItem('refreshToken', response.data.refresh)

      console.log('login.succesful');

      // Login worked, so send the user to the home page ('/')
      navigate('/')

    }catch(error){
      // This runs if the server refuses (wrong username or password, status 401),
      // or if the server can't be reached.
      console.error('invalid credentials')

      // Save a message in state so it shows on the screen
      setError('Invalid credentials')

    }finally{
      // Runs whether login worked or failed,
      // so the spinner always turns off.
      setLoading(false)
    }

  }


  // ---------- THE SCREEN (what the user sees) ----------
  // Classes like "container", "row", "form-control", "btn" are Bootstrap
  // classes that handle layout and styling.
  return (
    <>
         <div className='container'>
      <div className='row justify-content-center'>
        <div className='col-md-6 bg-light-dark p-5 rounded'>

          {/* Heading */}
          <h3 className='text-light text-center mb-4'>Login to our portal</h3>

          {/* When the form is submitted, run handleLogin */}
          <form onSubmit={handleLogin}>

            {/* USERNAME BOX
                value={username}: the box always shows what is in memory.
                onChange: on every keystroke, save the new text with setUsername.
                Together they keep the screen and the memory in sync. */}
            <div className='mb-3'>
              <input
                type='text'
                className='form-control'
                placeholder='Username'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>


            {/* PASSWORD
                type='password' hides the characters as dots.
                Works the same way as the username box. */}
            <div className='mb-5'>
              <input
                type='password'
                className='form-control'
                placeholder='enter Password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              </div>

              {/* ERROR MESSAGE
                  Only appears when "error" has text in it (after a failed login).
                  "error && ..." means: show this only if error is not empty. */}
              {error && <div className='text-danger'>{error}</div>}

            {/* LOGIN BUTTON
                disabled={loading}: while waiting, the button can't be clicked again.
                While loading it shows a spinner and "logging...",
                otherwise it shows "Login". */}
            <button type='submit' className='btn btn-info d-block mx-auto' disabled={loading}>
              {loading ? (
                <>
                  <span className='spinner-border spinner-border-sm me-2'></span>
                  logging...
                </>
              ) : (
                'Login'
              )}
            </button>

          </form>
        </div>
      </div>
    </div>
    </>
 
  )
}

// Lets other files import this component, e.g. in your routes:
// <Route path='/login' element={<Login />} />
export default Login;