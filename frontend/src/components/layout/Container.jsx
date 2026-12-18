import React from 'react'

const Container = ({ children, className = '', noMobileMargin = false, ...props }) => {
   const marginClass = noMobileMargin ? 'mx-auto' : 'mx-[20px] lg:mx-auto'

   return (
      <div className={`max-w-[1320px] ${marginClass} ${className}`} {...props}>
         {children}
      </div>
   )
}

export default Container