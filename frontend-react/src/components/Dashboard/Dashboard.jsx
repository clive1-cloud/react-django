/* =====================================================================
   Dashboard.jsx  -- the page only logged-in users can see (route /dashboard)
   ---------------------------------------------------------------------
   Two layers of protection:
     1. Browser side: App.jsx wraps it in <PrivateRoute>, which redirects
        to /login when isLoggedIn is false.
     2. Server side: it calls GET /api/v1/protected-view/, which Django
        guards with IsAuthenticated (accounts/views.py -> ProtectedView).

   The request goes through axioInstance.js, so:
     - the "Authorization: Bearer <token>" header is added automatically
       (the header written below does the same thing and is redundant);
     - if the access token expired (401), the instance refreshes it and
       repeats the request without this component noticing.

   When the request works, the console shows:
     success: { status: "request was permitted" }
   ===================================================================== */
import React, {useEffect } from 'react'
import axios from 'axios'                 // not used; axioInstance is used instead
import axioInstance  from '../../axioInstance'

const Dashboard = () => {
  const accessToken = localStorage.getItem('accessToken')

  // useEffect with an empty [] runs once, right after the page appears.
  // It is the usual place to load data from the server.
  useEffect(() => {
    const fetchProtectedData = async () => {
      try{
        // A full URL overrides axioInstance's baseURL. The short form
        // axioInstance.get('protected-view/') would reach the same endpoint.
        const response = await axioInstance.get('http://127.0.0.1:8000/api/v1/protected-view/',{
          headers: {
            Authorization: `Bearer ${accessToken }`
          }}
        )
        console.log('success:', response.data);

      }catch(error
      ){
        console.error('Error fetching data:', error)
      }
    }
    fetchProtectedData();
  }, [])

  return (
    <div className='text-light container'>
      Dashboard
    </div>
  )
}

export default Dashboard
