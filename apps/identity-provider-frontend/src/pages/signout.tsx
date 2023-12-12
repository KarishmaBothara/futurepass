import React from 'react'

export default function Signout() {
  React.useEffect(() => {
    window.localStorage.clear()
    window.location.replace(
      document.referrer === window.location.href
        ? window.location.origin
        : document.referrer,
    )
  }, [])

  // eslint-disable-next-line react/jsx-no-useless-fragment -- we need return this otherwise it won't be a valid JSX component
  return <></>
}
