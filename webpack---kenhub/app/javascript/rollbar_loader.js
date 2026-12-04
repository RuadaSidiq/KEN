import supportedBrowsers from "supported_browsers"
import Rollbar from "rollbar"
import thrownByBrowserExtension from "thrown_by_browser_extension"

// Errors our code already sent; Rollbar's unhandledrejection handler would
// send them again when nobody catches the rejection
const reportedErrors = new WeakSet()

// Firefox throws this when our code touches an object owned by privileged code
// (extensions, the browser itself). Cross-origin access ends in "on
// cross-origin object".
const PRIVILEGED_ACCESS = /^Permission denied to access property "[^"]+"$/

// This bundle loads async in the head, so the body may not be parsed yet
let documentParsed = document.readyState !== "loading"
document.addEventListener("DOMContentLoaded", () => {
  documentParsed = true
}, {once: true})

const _rollbarConfig = {
  accessToken: window.gon.rollbarAccessToken,
  captureUncaught: true,
  captureUnhandledRejections: true,
  hostSafeList: [
    // only tracks errors from our assets to reduce noise from browser plugins
    "kenhub.com/assets",
    "stripe.com",
    "typeform.com",
    "helpscout.com",
    "google.com",
    "amplitude.com",
    "changelog.kenhub.com"
  ],
  checkIgnore: (isUncaught, args, payload) => {
    if (!supportedBrowsers.test(window.navigator.userAgent)) return true
    if (isAutomatedBrowser()) return true
    if (!window.location.hostname.endsWith(".kenhub.com")) return true
    if (thrownByBrowserExtension(payload)) return true
    // Injected scripts can wipe the page, and our teardown code then trips
    // over the missing body (Rollbar item 20310)
    if (documentParsed && !document.body) return true

    // Rollbar passes the raw `arguments` object of Rollbar.warn/error/info
    // calls, which has no Array methods. Throwing here makes Rollbar drop
    // checkIgnore for the rest of the page session.
    const argList = Array.from(args || [])
    if (isUncaught && argList.some((arg) => reportedErrors.has(arg))) {
      return true
    }

    // 429 is the WAF rate limit doing its job, mostly against crawlers
    if (argList.some((arg) => arg && arg.status === 429)) return true

    const ignoredMessages = [
      // A dropped network request in Chrome, Firefox, Safari and older
      // Safari. Turbo already retries a failed visit as a full page load
      "Failed to fetch",
      "NetworkError when attempting to fetch resource.",
      "Load failed",
      "A network error occurred.",
      "The user aborted a request.",
      "The operation was aborted.",
      "Sound playback failed",
      "The operation is not supported.",
      "signal is aborted without reason"
    ]

    return argList.some((arg) => {
      const message = typeof arg === "string" ? arg : arg && arg.message
      if (typeof message !== "string") return false

      return ignoredMessages.includes(message.trim()) ||
        PRIVILEGED_ACCESS.test(message)
    })
  },
  enabled: !window.gon.disableRollbarJs,
  verbose: window.gon.railsEnv !== "production",
  payload: {
    environment: window.gon.railsEnv,
    client: {
      javascript: {
        sourceMapEnabled: true,
        codeVersion: window.gon.release,
        guessUncaughtFrames: true
      }
    }
  }
}

if (window.gon.currentUser) {
  _rollbarConfig.payload.person = {
    id: window.gon.currentUser.userId,
    email: window.gon.currentUser.email,
    colorBlindness: window.gon.colorBlindness
  }
}

window.Rollbar = new Rollbar(_rollbarConfig)
window.Rollbar.markReported = (error) => reportedErrors.add(error)

// Crawlers like Ahrefs run headless Chrome behind a normal Chrome user agent,
// but the client hints and the webdriver flag still give them away
function isAutomatedBrowser() {
  const {webdriver, userAgentData} = window.navigator
  if (webdriver === true) return true

  const brands = userAgentData?.brands || []
  return brands.some(({brand}) => brand === "HeadlessChrome")
}
