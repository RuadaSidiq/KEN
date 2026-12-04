/* global I18n */

import {Controller} from "@hotwired/stimulus"
import {getUserLocales} from "get-user-locale"
import userSettings from "../user_settings"

class LanguageSelectionController extends Controller {
  static targets = ["headline", "button"]

  connect() {
    if (I18n.locale !== "en") return
    if (userSettings.get("language_selected")) return

    this.locale = this.getAlternativeLocale()
    if (!this.locale || this.locale === I18n.locale) return

    this.open()
  }

  getAlternativeLocale() {
    const browserLocales =
      getUserLocales().map((locale) => locale.split("-")[0])
    return browserLocales.filter(v =>
      window.gon.availableLocales.includes(v)
    )[0]
  }

  open() {
    this.headlineTarget.innerHTML =
      I18n.t("js.language_selection_cta.message", {locale: this.locale})
    this.buttonTarget.innerHTML =
      I18n.t("js.language_selection_cta.cta", {locale: this.locale})
    this.element.classList.remove("hide")
  }

  close() {
    userSettings.set("language_selected",  true)
    this.element.remove()
  }

  changeLanguage() {
    this.close()
    window.location = `/${this.locale}`
  }
}

export default LanguageSelectionController
