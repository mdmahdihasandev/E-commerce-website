 import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * Reusable component that automatically scrolls the window to the top
 * whenever route location (pathname or search params) changes.
 */
const ScrollToTop = () => {
  const { pathname, search } = useLocation()

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [pathname, search])

  return null
}

export default ScrollToTop
