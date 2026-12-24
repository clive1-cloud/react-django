/* =====================================================================
   axioInstance.js  -- a pre-configured axios for talking to Django
   ---------------------------------------------------------------------
   Instead of writing the full server address and the token header in
   every component, components import this instance:

       import axioInstance from '../../axioInstance'
       axioInstance.get('protected-view/')

   It does three jobs automatically:
     1. baseURL   -> prefixes every relative path with the API address
                     from frontend-react/.env (VITE_BACKEND_BASE_API,
                     e.g. http://127.0.0.1:8000/api/v1/)
     2. request interceptor  -> adds  Authorization: Bearer <accessToken>
                                (Django's JWTAuthentication reads this header)
     3. response interceptor -> if Django answers 401 (access token expired),
                                get a new access token from token/refresh/ and
                                repeat the original request once.

   Used by: components/Dashboard/Dashboard.jsx
   (Login.jsx and Register.jsx use plain axios because no token exists yet.)
   ===================================================================== */
import axios from "axios"

// Vite only exposes .env variables whose names start with VITE_.
// Restart `npm run dev` after editing .env.
const baseURL = import.meta.env.VITE_BACKEND_BASE_API
const axioInstance = axios.create({

    baseURL: baseURL
})

// ---------------------------------------------------------------------
// REQUEST INTERCEPTOR: runs BEFORE every request leaves the browser
// ---------------------------------------------------------------------
axioInstance.interceptors.request.use(
    function(config){
        console.log('request without authheader==>',config);
        const accessToken = localStorage.getItem('accessToken')
        if(accessToken){
            // Attach the token so Django knows who is calling
            config.headers['Authorization'] = `Bearer ${accessToken}`
        }
        console.log(config);
        return config;   // must return config or the request is never sent
    },
    function(error){
        return Promise.reject(error);
    }
)

// ---------------------------------------------------------------------
// RESPONSE INTERCEPTOR: runs AFTER every response comes back
// ---------------------------------------------------------------------

axioInstance.interceptors.response.use(
    // Success (2xx): pass the response through unchanged
    function(response){
        return response;
    },

    //handle failed responses
    async function(error){
        const originalRequest = error.config;
        // 401 = "your token is missing/expired". The `retry` flag makes sure
        // we only try refreshing once, so we never loop forever.
        if(error.response?.status === 401 && !originalRequest.retry){
            originalRequest.retry = true;
            const refreshToken = localStorage.getItem('refreshToken')
            try{
                    // Ask simplejwt's TokenRefreshView (api/urls.py) for a new access token
                    const response = await axioInstance.post('token/refresh/', {refresh: refreshToken})
                    console.log('New access token')
                    localStorage.setItem('accessToken', response.data.access)
                    // Repeat the original request with the fresh token
                    originalRequest.headers['Authorization'] = `Bearer ${response.data.access}`
                    return axioInstance(originalRequest)

                }catch(error){

                    // Refresh token also expired/invalid: clear the tokens.
                    // The user will need to log in again.
                    localStorage.removeItem('accessToken')
                    localStorage.removeItem('refreshToken')

            }

        }
        // Any other error (or a failed refresh) goes back to the component's catch block
        return Promise.reject(error);
    }
)

export default axioInstance;
