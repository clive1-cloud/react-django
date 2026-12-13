import React from 'react'

const Button = (props) => {
  return (
   <>{/* this class gives dynamic value to the button that by using props, we can allocate the same class to various button with different name. this button is the parent component with the help of props its being distributed to other child components */}
    <a className={`btn ${props.class}`} href='#'>{props.text}</a>

   </>
  )
}

export default Button;
