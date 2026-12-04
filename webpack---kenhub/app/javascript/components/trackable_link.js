import * as Ladda from "ladda"
import PropTypes from "prop-types"
import React from "react"

export default function TrackableLink({
  className,
  trackingEvent,
  trackingElement,
  onClick,
  children,
  ladda,
  href
}) {
  const linkElement = React.useRef(null)
  const [linkClicked, setLinkClicked] = React.useState(false)
  function onLinkClick(e) {
    if (linkClicked) return
    setLinkClicked(true)
    const loader = ladda && Ladda.create(linkElement.current).start()
    onClick?.(e)?.catch?.(() => {
      loader?.stop()
      setLinkClicked(false)
    })
  }
  return (
    <a
      ref={linkElement}
      href={href}
      className={className}
      data-track={trackingEvent}
      data-track-element={trackingElement}
      data-style={ladda || undefined}
      onClick={onLinkClick}>
      {children}
    </a>
  )
}

TrackableLink.propTypes = {
  className: PropTypes.string,
  trackingEvent: PropTypes.string.isRequired,
  trackingElement: PropTypes.string,
  onClick: PropTypes.func,
  children: PropTypes.node.isRequired,
  ladda: PropTypes.string,
  href: PropTypes.string
}
