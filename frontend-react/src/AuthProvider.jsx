// useState: memory for a value
// createContext: builds the "notice board"
// useContext: lets a component read the notice board (used in other files)
import {useState, useContext, createContext} from 'react'

// Create the notice board. Export it below so other files can read it.
const AuthContext = createContext();

// AuthProvider is a wrapper component. Everything placed inside it
// can read and change the notice board.
// "children" means "whatever components are placed inside this wrapper".
const AuthProvider = ({children}) => {

    // The notice: isLoggedIn is true or false.
    // localStorage.getItem('accessToken') returns the token, or null if none.
    // The "!!" turns that into true/false:
    //   token exists  -> true  (logged in)
    //   no token      -> false (logged out)
    // Because it checks on load, the user stays "logged in" after a page refresh.
    const[isLoggedIn, setIsLoggedIn] = useState(
        !!localStorage.getItem('accessToken')
    )

    return(
        // Put isLoggedIn and setIsLoggedIn on the notice board.
        // Anything inside {children} can now use them.
        <AuthContext.Provider value={{isLoggedIn, setIsLoggedIn}}>
            {children}
        </AuthContext.Provider>
    )
}

// Default export: the wrapper. Named export: the notice board itself.
export default AuthProvider;
export {AuthContext};