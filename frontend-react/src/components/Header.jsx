/* =====================================================================
   Header.jsx  -- the top navigation bar shown on every page
   ---------------------------------------------------------------------
   Connections:
     AuthContext (AuthProvider.jsx) -> isLoggedIn decides which buttons show
     Button.jsx                      -> reusable styled links
     react-router                    -> <Link> for the logo, useNavigate() after logout

   Logged out:  [login] [register]
   Logged in:   [Dashboard] [Logout]

   Logout does not call Django: JWT tokens are stateless, so "logging out"
   just means deleting them from the browser. Because setIsLoggedIn(false)
   updates the shared context, PrivateRoute/PublicRoute and this header all
   re-render immediately.
   ===================================================================== */
import React, {useContext} from 'react'
import Button from './Button'
import { Link, useNavigate } from 'react-router-dom'
import { AuthContext } from '../AuthProvider'


const Header = () => {
  // Read (and be able to change) the shared login state
  const {isLoggedIn, setIsLoggedIn} = useContext(AuthContext)
  // navigate('/path') changes the page from code (not from a click on a link)
  const navigate = useNavigate();
  const handleLogout = () =>{
    // 1. forget the tokens that Login.jsx saved
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    // 2. tell the whole app we are logged out
    setIsLoggedIn(false)
    console.log('Logged out');
    // 3. go to the login page
    navigate('/login')
  }
  return (
   <>


   <nav className="navbar container pt-3 pb-3 align-items-start">
        <Link className="navbar-brand text-light" to="/">
                stock prediction portal
        </Link>

        <div>
          {/* Conditional rendering: condition ? (if true) : (if false) */}
          {isLoggedIn ? (<>
            <Button text="Dashboard" class="btn-info" url="/dashboard"/>
            <button className='btn btn-danger' onClick ={handleLogout}>Logout</button>
            </>
          ) : (<>
              <Button text="login" class="btn-outline-info" url="/login"/>
        &nbsp;
        <Button text='register' class="btn-info" url="/register"/>
          </>)}

        </div>


   </nav>

   </>
  )
}

export default Header;
