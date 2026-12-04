/**
 * Cookiebot wrapper module
 * Provides a clean interface to check cookie consent status
 */

const cookiebot = {
  /**
   * Check if user has given consent for statistics cookies
   * @returns {boolean} true if user has consented to statistics cookies
   */
  hasUserConsent: () => {
    if (!window.Cookiebot) return true

    return !!window.Cookiebot?.consent?.statistics ||
      !!window.gon.hasUserConsent
  },

  /**
   * Register a callback for when user accepts cookies
   * @param {Function} callback - Function to call when cookies are accepted
   */
  onAccept: (callback) => {
    window.addEventListener("CookiebotOnAccept", () => {
      if (cookiebot.hasUserConsent()) callback()
    })
  },

  /**
   * Returns a promise that resolves when user has given consent
   * If user already has consent, resolves immediately
   * Otherwise, waits for CookiebotOnAccept event
   * @returns {Promise<void>}
   */
  userGaveConsent: () => {
    if (cookiebot.hasUserConsent()) {
      return Promise.resolve()
    }

    return new Promise(resolve => {
      cookiebot.onAccept(resolve)
    })
  }
}

export default cookiebot
