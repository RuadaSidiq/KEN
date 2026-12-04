/* global I18n */

import React, {useEffect} from "react"
import PropTypes from "prop-types"
import KenhubModal from "./kenhub_modal"
import InlineRegistration from "./inline_registration"
import {useModal} from "../modal_provider"
import viewportHelper from "../viewport_helper"
import {useSmScreen} from "./media_query"
import {mobileVariantPropType} from "./mobile_registration_wall"

const IDENTIFIER = "registration"

function RegistrationModal({
  leftColumnContent, source, isOpen, neverClose, mobileVariant, ...props
}) {
  const {activeModal, closeModal} = useModal()
  const variant = useMobileVariant(mobileVariant, activeModal === IDENTIFIER)

  return (
    <KenhubModal
      isOpen={isOpen}
      neverClose={neverClose}
      identifier={IDENTIFIER}
      className={
        `modal-registration ${variant ? "modal-registration--mobile" : ""}`
      }
      backdropClassName={variant ? "modal-backdrop--light" : ""}
      label={I18n.t("js.registration_modal.label")}
      {...props}
    >
      <InlineRegistration
        source={source}
        leftColumnContent={variant?.leftColumnContent || leftColumnContent}
        mobileVariant={variant}
        onClose={variant && !neverClose ? closeModal : undefined}
      />
    </KenhubModal>
  )
}

function useMobileVariant(mobileVariant, open) {
  const smScreen = useSmScreen()
  const active = Boolean(mobileVariant) && smScreen

  // re-scrolls every time the modal opens, but never while it is closed
  useEffect(() => {
    if (!active || !open) return

    // the page may have been left via Turbo before this effect runs
    const target = scrollTargetElement(mobileVariant.scrollTarget())
    if (target?.isConnected) viewportHelper.goTo(target)
  }, [active, open])

  return active ? mobileVariant : undefined
}

function scrollTargetElement(target) {
  return typeof target === "string" ? document.querySelector(target) : target
}

RegistrationModal.propTypes = {
  leftColumnContent: PropTypes.node.isRequired,
  neverClose: PropTypes.bool,
  source: PropTypes.string,
  isOpen: PropTypes.bool,
  mobileVariant: mobileVariantPropType
}

export default RegistrationModal
