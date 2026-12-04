import React, {useEffect, useRef, useState} from "react"
import Modal from "react-modal"
import PropTypes from "prop-types"
import {useModal} from "../modal_provider"

export const transitionDelay = 500

// main div of the Kehub site
Modal.setAppElement(document.getElementById("panel"))

// react-modal portals still in document.body, each with a function that
// closes its modal. Turbo replaces the body before Stimulus unmounts React
// roots, so a render waits until every portal is gone.
const portals = new Map()
let resumeRender = null

function removePortal(token) {
  portals.delete(token)
  if (portals.size || !resumeRender) return

  const resume = resumeRender
  resumeRender = null
  resume()
}

document.addEventListener("turbo:before-render", event => {
  if (!portals.size) return

  event.preventDefault()
  resumeRender = event.detail.resume
  portals.forEach(close => close())
})

function KenhubModal({
  identifier,
  className,
  backdropClassName = "",
  isOpen,
  neverClose = false,
  shouldCloseOnOverlayClick = true,
  label,
  title,
  subtitle,
  children,
  onOpen = () => { },
  onClose = () => { }
}) {
  const {activeModal, openModal, closeModal} = useModal()
  const active = activeModal === identifier
  // Mount react-modal only while open or closing, so closed modals add no
  // portal to the body
  const [mounted, setMounted] = useState(active)
  if (active && !mounted) setMounted(true)
  const mountedRef = useRef(mounted)
  mountedRef.current = mounted
  const closeModalRef = useRef(closeModal)
  closeModalRef.current = closeModal

  function onModalClosed() {
    setMounted(false)
    if (onClose) setTimeout(onClose)
  }

  useEffect(() => {
    if (isOpen) openModal(identifier)
  }, [isOpen])

  useEffect(() => {
    if (!mounted) return undefined

    const token = {}
    portals.set(token, () => closeModalRef.current())
    // Opened while a Turbo render waits for the portals to go
    if (resumeRender) closeModalRef.current()
    return () => {
      // Unmounted while open or closing: react-modal removes the portal only
      // after the close timeout
      if (mountedRef.current) {
        setTimeout(() => removePortal(token), transitionDelay)
      } else {
        removePortal(token)
      }
    }
  }, [mounted])

  if (!mounted) return null

  return (
    <Modal
      isOpen={active}
      className={{
        base: `modal fade ${className}`,
        afterOpen: "in",
        beforeClose: "closing"
      }}
      portalClassName="react-modal-portal"
      overlayClassName={{
        base: `modal-backdrop fade ${backdropClassName}`,
        afterOpen: "in",
        beforeClose: "closing"
      }}
      bodyOpenClassName="modal-open"
      contentLabel={label}
      onAfterOpen={onOpen}
      onRequestClose={!neverClose && closeModal}
      shouldCloseOnOverlayClick={shouldCloseOnOverlayClick}
      onAfterClose={onModalClosed}
      closeTimeoutMS={transitionDelay}
    >
      {!!title &&
        <div className="modal-header">
          <button className="btn btn-link close" onClick={closeModal}></button>
          <h3 className="modal-title">{title}</h3>
          {subtitle}
        </div>}
      {children}
    </Modal>
  )
}

KenhubModal.propTypes = {
  identifier: PropTypes.string.isRequired,
  className: PropTypes.string.isRequired,
  backdropClassName: PropTypes.string,
  label: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  isOpen: PropTypes.bool,
  neverClose: PropTypes.bool,
  shouldCloseOnOverlayClick: PropTypes.bool,
  onOpen: PropTypes.func,
  onClose: PropTypes.func
}

export default KenhubModal
