/* global I18n  */

import {Controller} from "@hotwired/stimulus"
import turnstileLoader from "../turnstile_loader"

class RecaptchaController extends Controller {
  static targets = ["container"]

  connect() {
    if (window.gon.canBypassRecaptcha) return

    turnstileLoader()
      .then((turnstile) => this.renderRecaptcha(turnstile))
      .catch(() => this.onError())
  }

  disconnect() {
    this.turnstile?.remove(this.widgetId)
  }

  renderRecaptcha(turnstile) {
    if (!this.hasContainerTarget) return

    this.turnstile = turnstile
    this.widgetId = turnstile.render(this.containerTarget, {
      callback: this.onSuccess.bind(this),
      "error-callback": this.onError.bind(this),
      "expired-callback": this.onExpired.bind(this)
    })
  }

  onExpired() {
    this.reset()
  }

  reset() {
    this.turnstile?.reset(this.widgetId)
  }

  onSuccess() {
    this.dispatch("success")
  }

  onError() {
    window.dispatchEvent(new CustomEvent("toast:add", {
      detail: {
        title: I18n.t("js.recaptcha_error.title"),
        subtitle: I18n.t("js.recaptcha_error.subtitle_html"),
        type: "alert",
        duration: false
      }
    }))
    this.dispatch("failure")
  }
}

export default RecaptchaController
