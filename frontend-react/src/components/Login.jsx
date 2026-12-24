/* =====================================================================
   Login.jsx  -- the login form
   ---------------------------------------------------------------------
   Full flow when the user clicks "Login":

     1. React sends  POST http://127.0.0.1:8000/api/v1/token/
                     body: { username, password }
     2. Django (api/urls.py -> simplejwt TokenObtainPairView) checks the
        username/password against the hashed password in the User table.
     3. Correct  -> 200 { access: "...", refresh: "..." }
        Wrong    -> 401 { detail: "No active account found ..." }
     4. On success React saves both tokens in localStorage, sets
        isLoggedIn = true in AuthContext and goes to "/".
        axioInstance.js will now attach the access token to future requests.

   This page is wrapped in <PublicRoute> (App.jsx), so a logged-in user
   is redirected to /dashboard.
   ===================================================================== */
import React, { useContext, useState } from 'react'
import axios from 'axios'
import {useNavigate} from 'react-router-dom'
import { AuthContext } from '../AuthProvider'

const Login = () => {

  // What the user types (controlled inputs, see the form below)
  const [username, setUsername] = useState('')
  const [password, setPassword]  = useState('')
  // true while waiting for Django: shows a spinner and disables the button
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  // Message shown in red when the login fails
  const [error, setError] = useState('')
  // Only setIsLoggedIn is used. (`isLoggedin` is spelled differently from the
  // context key `isLoggedIn`, so it is undefined; it is not used anywhere.)
  const {isLoggedin, setIsLoggedIn} = useContext(AuthContext)


  const handleLogin = async (e) =>{
    e.preventDefault();   // stop the browser from reloading the page on submit
    setLoading(true);

    const userData = {username, password}
    console.log('userData===>', userData);

    try{
      // Plain axios with the full URL (no token is needed to log in)
      const response = await axios.post('http://127.0.0.1:8000/api/v1/token/', userData)
      // Save the tokens so they survive a page refresh.
      // AuthProvider reads 'accessToken' on load; axioInstance reads both.
      localStorage.setItem('accessToken', response.data.access)
      localStorage.setItem('refreshToken', response.data.refresh)
      console.log('login succesful');
      setIsLoggedIn(true)   // Header switches to Dashboard/Logout buttons
      navigate('/')

    }catch(error){
      console.error('invalid credentials')
      setError('Invalid credentials')
    }finally{
      setLoading(false)     // always stop the spinner
    }

  }


  return (
    <>
         <div className='container'>
      <div className='row justify-content-center'>
        <div className='col-md-6 bg-light-dark p-5 rounded'>

          {/* Heading */}
          <h3 className='text-light text-center mb-4'>Login to our portal</h3>

          {/* When the form is submitted, run handlelogin */}
          <form onSubmit={handleLogin}>

            {/* USERNAME: value + onChange keep the box and the state in sync */}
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
                type='password' hides the characters as dots. */}
            <div className='mb-5'>
              <input
                type='password'
                className='form-control'
                placeholder='enter Password'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              </div>
              {/* Only shown when error is not an empty string */}
              {error && <div className='text-danger'>{error}</div>}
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

export default Login;
