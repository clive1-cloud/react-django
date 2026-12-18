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
