/* =====================================================================
   PrivateRoute.jsx  -- a "guard" for pages that need a logged-in user
   ---------------------------------------------------------------------
   Used in App.jsx like this:
     <Route path='/dashboard' element={<PrivateRoute><Dashboard/></PrivateRoute>}/>

   - Logged in?     -> show the wrapped page ({children}, here <Dashboard/>)
   - Not logged in? -> <Navigate> sends the browser to /login instead

   The login state comes from AuthProvider.jsx through AuthContext.
   Note: this only hides the page in the browser. The real protection is on
   the Django side (IsAuthenticated in accounts/views.py), which rejects
   requests without a valid token.
   ===================================================================== */
import { useContext } from "react";
import { AuthContext } from "./AuthProvider";
import { Navigate } from "react-router-dom";

import React from 'react'

const PrivateRoute = ({ children }) => {
    // Read the shared login flag from the "notice board" (AuthContext)
    const { isLoggedIn} = useContext(AuthContext)
    return isLoggedIn ?  (
        children
    ) : (
        <Navigate to='/login' />
    )

}

export default PrivateRoute;
