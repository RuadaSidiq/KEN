/* global I18n */

import React from "react"
import TrackableLink from "./trackable_link"
import Popover from "./popover"

export default (props) => (
  <Popover
    target={props.target}
    onClose={props.onClose}
    isOpen={props.isOpen}
    placement={props.placement}
    modifiers={props.modifiers}
    title={I18n.t("js.premium_popover.title")}
    content={I18n.t("js.premium_popover.content")}>
    <TrackableLink
      trackingEvent="pricing page clicked"
      trackingElement={props.element}
      href={window.gon.pricingPath}
      onClick={props.onClose}>
      {I18n.t("js.premium_popover.cta")}
    </TrackableLink>
  </Popover>
)
