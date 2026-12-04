import {Controller} from "@hotwired/stimulus"

class ShowButtonController extends Controller {
  static targets = ["target", "focus"]

  action() {
    this.targetTarget.classList.remove("hide")
    if (this.hasFocusTarget) this.focusTarget.focus()
  }
}

export default ShowButtonController
