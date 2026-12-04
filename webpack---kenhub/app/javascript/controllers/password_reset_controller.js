import {Controller} from "@hotwired/stimulus"
import {refetchAuthenticityToken} from "../refresh_authenticity_token"

// Holds the reset form's submit until Turnstile has put its token in the
// form, as the server answers a request without one with a 400.
class PasswordResetController extends Controller {
  static targets = ["form", "submitButton"]

  submitForm() {
    this.submitRequested = true
    this.submitIfReady()
  }

  recaptchaSucceeded() {
    this.submitIfReady()
  }

  recaptchaFailed() {
    this.submitRequested = false
    if (!this.hasSubmitButtonTarget) return

    this.laddaController()?.stop()
    this.submitButtonTarget.disabled = true
  }

  submitIfReady() {
    if (!this.submitRequested || !this.hasToken() || this.refreshing) return

    this.refreshing = true
    refetchAuthenticityToken().then(() => {
      this.refreshing = false
      // Turnstile may have failed or expired while the CSRF token loaded
      if (!this.submitRequested || !this.hasToken()) return

      this.submitRequested = false
      if (this.hasFormTarget) this.formTarget.submit()
    })
  }

  // read from the form, as Turnstile clears an expired token from the field
  hasToken() {
    if (window.gon.canBypassRecaptcha) return true

    const input =
      this.formTarget.querySelector("[name='cf-turnstile-response']")
    return Boolean(input?.value)
  }

  laddaController() {
    return this.application.getControllerForElementAndIdentifier(
      this.submitButtonTarget, "ladda"
    )
  }
}

export default PasswordResetController
