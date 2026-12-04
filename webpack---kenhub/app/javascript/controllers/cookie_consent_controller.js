import {Controller} from "@hotwired/stimulus"

// Buttons of the cookie consent modal: allow and reject submit the choice
// to Cookiebot directly, customize opens its banner on the detail toggles.
// Allow accepts all cookies; reject keeps a previous marketing choice.
export default class CookieConsentController extends Controller {
  allow() {
    this.submit(true)
  }

  reject() {
    this.submit(false)
  }

  customize() {
    if (!window.Cookiebot) return

    // the banner renders asynchronously and is activated right after this
    // event; clicking before that expands it in place instead of the popup
    window.addEventListener("CookiebotOnDialogDisplay", () => {
      setTimeout(() => {
        document.getElementById("CybotCookiebotDialogBodyLevelButtonCustomize")
          ?.click()
      })
    }, {once: true})
    window.Cookiebot.show()
  }

  submit(optIn) {
    const marketing = optIn || !!window.Cookiebot?.consent?.marketing
    window.Cookiebot?.submitCustomConsent(optIn, optIn, marketing)
  }
}
