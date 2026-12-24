/* =====================================================================
   PublicRoute.jsx  -- the opposite of PrivateRoute
   ---------------------------------------------------------------------
   For pages that only make sense when the user is NOT logged in
   (Login and Register). Used in App.jsx:
     <Route path='/login' element={<PublicRoute><Login/></PublicRoute>}/>

   - Not logged in -> show the page ({children})
   - Logged in     -> redirect to /dashboard (no point logging in twice)

   Because Login.jsx calls setIsLoggedIn(true) after a successful login,
   this guard re-renders and the user leaves the login page automatically.
   ===================================================================== */
import { useContext } from "react";
import { AuthContext } from "./AuthProvider";
import { Navigate } from "react-router-dom";


const PublicRoute = ({children}) => {
    const { isLoggedIn} = useContext(AuthContext)

  return !isLoggedIn ? (
   children
  ) : (
    <Navigate to='/dashboard'/>
  )
}

export default PublicRoute;
