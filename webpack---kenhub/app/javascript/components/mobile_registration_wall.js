/* global I18n */

import React from "react"
import PropTypes from "prop-types"

function MobileRegistrationWall({titleHtml, subtitleHtml}) {
  return (
    <div className="reg-wall-modal reg-wall-modal--mobile">
      <h2
        className="modal-title"
        dangerouslySetInnerHTML={{__html: titleHtml}}
      ></h2>
      <p
        className="description"
        dangerouslySetInnerHTML={{__html: subtitleHtml}}
      ></p>
    </div>
  )
}

export function mobileRegistrationVariant(kind, scrollTarget) {
  function copy(key) {
    return I18n.t(`js.inline_registration.mobile.${kind}_${key}`)
  }

  return {
    leftColumnContent: (
      <MobileRegistrationWall
        titleHtml={copy("title_html")}
        subtitleHtml={copy("subtitle_html")}
      />
    ),
    submitLabel: copy("submit"),
    scrollTarget
  }
}

export const mobileVariantPropType = PropTypes.shape({
  leftColumnContent: PropTypes.node.isRequired,
  submitLabel: PropTypes.string.isRequired,
  scrollTarget: PropTypes.func.isRequired
})

MobileRegistrationWall.propTypes = {
  titleHtml: PropTypes.string.isRequired,
  subtitleHtml: PropTypes.string.isRequired
}
