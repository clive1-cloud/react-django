/* =====================================================================
   Button.jsx  -- a reusable link that looks like a Bootstrap button
   ---------------------------------------------------------------------
   Props (values passed in by the parent component):
     text  -> the label shown on the button
     class -> extra Bootstrap classes, e.g. "btn-info" or "btn-outline-info"
     url   -> where to go when clicked (a route defined in App.jsx)

   Example (from Header.jsx):
     <Button text="login" class="btn-outline-info" url="/login"/>

   It uses react-router's <Link> instead of <a href>, so clicking changes the
   page WITHOUT reloading the browser (the login state and memory are kept).
   ===================================================================== */
import React from 'react'
import { Link } from 'react-router-dom';

const Button = (props) => {
  return (
   <>{/* this class gives dynamic value to the button that by using props, we can allocate the same class to various button with different name. this button is the parent component with the help of props its being distributed to other child components */}
    <Link className={`btn ${props.class}`} to={props.url}>{props.text}</Link>

   </>
  )
}

export default Button;
