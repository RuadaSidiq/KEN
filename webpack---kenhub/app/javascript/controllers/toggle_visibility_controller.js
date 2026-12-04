import {Controller} from "@hotwired/stimulus"

class ToggleVisibilityController extends Controller {
  toggle(event) {
    const isOpen = this.element.classList.toggle("open")
    const trigger = event?.currentTarget

    // only triggers that declare the attribute opt into the disclosure state,
    // the other callers keep their markup untouched
    if (trigger?.hasAttribute("aria-expanded")) {
      trigger.setAttribute("aria-expanded", String(isOpen))
    }
  }

  expand(event) {
    this.element.classList.add("open")
    event.currentTarget.setAttribute("aria-expanded", "true")
  }
}

export default ToggleVisibilityController
