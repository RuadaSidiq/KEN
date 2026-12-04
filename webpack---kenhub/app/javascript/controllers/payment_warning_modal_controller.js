import {Controller} from "@hotwired/stimulus"
import modal from "../modal"

// Opens the payment-warning modal on page load, but only when no other modal
// is already visible. Deferred to the next tick so every other controller has
// connected first (e.g. the welcome pricing modal).
class PaymentWarningModalController extends Controller {
  connect() {
    // modal() wraps/unwraps this element in a .modal-backdrop, which moves it
    // in the DOM. Stimulus treats the move as disconnect + connect, so
    // connect() runs again after closing — without this guard the modal would
    // immediately reopen.
    if (this.element.dataset.paymentWarningShown === "true") return

    setTimeout(() => {
      if (!this.element.isConnected) return
      if (document.body.classList.contains("modal-open")) return
      if (document.querySelector(".modal.in")) return

      this.element.dataset.paymentWarningShown = "true"
      modal(this.element)
    }, 0)
  }
}

export default PaymentWarningModalController
