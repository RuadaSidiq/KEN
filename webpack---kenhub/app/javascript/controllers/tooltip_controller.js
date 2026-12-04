import {Controller} from "@hotwired/stimulus"

import {
  flip,
  shift,
  arrow,
  offset,
  computePosition
} from "@floating-ui/dom"

class TooltipController extends Controller {
  static targets = ["button", "tooltip", "arrow"]
  static values = {
    placement: String,
    isOpen: Boolean
  }

  static openInstance = null

  connect() {
    this.handleOutsideClick = this.handleOutsideClick.bind(this)

    if (!this.isOpenValue) return

    this.show()
    setTimeout(() => {
      this.hide()
    }, 1000)
  }

  disconnect() {
    this.removeOutsideClickListener()
  }

  show(event) {
    if (!this.hasTooltipTarget) return

    // On touch devices, pointerenter fires before click during a tap.
    // Ignore it and let click->toggle handle visibility instead.
    if (event?.pointerType === "touch") return

    // Prevent a rapid pointerenter + click from toggling the tooltip
    // back off on desktop (both events fire within milliseconds)
    this.showWasTriggered = true
    setTimeout(() => {
      this.showWasTriggered = false
    }, 50)

    // close any other open tooltip before showing this one
    const {openInstance} = TooltipController
    if (openInstance && openInstance !== this) {
      openInstance.hide()
    }
    TooltipController.openInstance = this

    this.tooltipTarget.style.display = "block"
    this.addOutsideClickListener()
    const placement = this.placementValue || "top"

    computePosition(this.buttonTarget, this.tooltipTarget, {
      placement,
      middleware: [
        flip({padding: 5}),
        shift({padding: 5}),
        offset(7),
        arrow({element: this.arrowTarget})
      ]
    }).then(({x, y, middlewareData, placement}) => {
      Object.assign(this.tooltipTarget.style, {
        left: `${x}px`, top: `${y}px`
      })
      const {x: arrowX, y: arrowY} = middlewareData.arrow
      const staticSide = {
        top: "bottom",
        right: "left",
        bottom: "top",
        left: "right"
      }[placement.split("-")[0]]

      Object.assign(this.arrowTarget.style, {
        left: arrowX != null ? `${arrowX}px` : "",
        top: arrowY != null ? `${arrowY}px` : "",
        right: "",
        bottom: "",
        [staticSide]: "-4px"
      })
    })
  }

  hide(event) {
    if (!this.hasTooltipTarget) return

    // On touch devices, pointerleave fires before click during a tap.
    // Ignore it and let click->toggle handle visibility instead.
    if (event?.pointerType === "touch") return

    this.tooltipTarget.style.display = "none"
    this.removeOutsideClickListener()
    if (TooltipController.openInstance === this) {
      TooltipController.openInstance = null
    }
  }

  toggle() {
    if (!this.hasTooltipTarget) return
    if (this.showWasTriggered) return

    if (this.tooltipTarget.style.display !== "block") {
      this.show()
    } else {
      this.hide()
    }
  }

  handleOutsideClick(event) {
    if (!this.element.contains(event.target)) {
      this.hide()
    }
  }

  addOutsideClickListener() {
    document.addEventListener("pointerdown", this.handleOutsideClick)
  }

  removeOutsideClickListener() {
    document.removeEventListener("pointerdown", this.handleOutsideClick)
  }
}

export default TooltipController
