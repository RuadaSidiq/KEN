import {Controller} from "@hotwired/stimulus"
import React from "react"
import {createRoot} from "react-dom/client"
import PremiumPopover from "../components/premium_popover"

class PopoverController extends Controller {
  static targets = ["link"]
  currentPopover = null
  currentTarget = null

  show(event) {
    const target = event.currentTarget

    if (this.currentTarget === target) {
      this.hide()
      return
    }

    if (this.currentPopover) {
      this.hide()
    }

    const container = document.createElement("div")
    document.body.appendChild(container)
    const root = createRoot(container)
    const popoverProps = {
      target: target,
      element: event.params.element,
      placement: "right",
      modifiers: [{
        name: "flip",
        options: {fallbackPlacements: ["right", "bottom", "top"]}
      }],
      onClose: () => {
        root.unmount()
        container.remove()
        this.resetState()
      },
      isOpen: true
    }

    root.render(<PremiumPopover {...popoverProps} />)
    this.currentPopover = {root, container}
    this.currentTarget = target
  }

  hide() {
    if (this.currentPopover) {
      this.currentPopover.root.unmount()
      this.currentPopover.container.remove()
      this.resetState()
    }
  }

  resetState() {
    this.currentPopover = null
    this.currentTarget = null
  }
}

export default PopoverController
