/* global I18n */

// see https://secure.helpscout.net/settings/beacons/
import $ from "cash-dom"

const defaultOptions = {
  color: "#0099FF",
  labels: I18n.t("js.helpscout.site.labels")
}

let loadingPromise = null

function helpscoutLoader() {
  const isBeaconReady =
    window.Beacon &&
    typeof window.Beacon === "function" &&
    window.beaconIsReady

  if (isBeaconReady) {
    return Promise.resolve(window.Beacon)
  }

  // If already loading, return the existing promise
  if (loadingPromise) {
    return loadingPromise
  }

  loadingPromise = new Promise((resolve, reject) => {
    // Initialize Beacon with a queue for commands before the script loads
    window.Beacon = (method, options, data) => {
      window.Beacon.readyQueue.push({method, options, data})
    }
    window.Beacon.readyQueue = []

    // Load the HelpScout Beacon script
    const script = document.createElement("script")
    script.type = "text/javascript"
    script.async = true
    script.src = "https://beacon-v2.helpscout.net"

    script.onerror = () => {
      reject(new Error("Failed to load HelpScout Beacon script"))
    }

    const firstScript = document.getElementsByTagName("script")[0]
    firstScript.parentNode.insertBefore(script, firstScript)

    window.Beacon("init", window.gon.helpscoutBeaconToken)
    window.Beacon("identify", getUserInformation())
    window.Beacon("config", Object.assign(defaultOptions, getOptions()))
    // saving this flag to Beacon.isReady didn't work on all browsers
    window.Beacon("on", "ready", () => {
      window.beaconIsReady = true
      if (typeof window.Beacon === "function") resolve(window.Beacon)
    })
    // closes the beacon before saving the current page to cache
    // otherwise it would show a broken beacon when going back in history
    document.addEventListener("turbo:visit", () => {
      if (typeof window.Beacon === "function") window.Beacon("close")

      window.Beacon = undefined
      window.beaconIsReady = false
      loadingPromise = null
    })
  })

  return loadingPromise
}

function getUserInformation() {
  if (!window.gon.currentUser) return {}
  return {
    email: window.gon.currentUser.email,
    // Identifies a user in Secure Mode. It enables identity verification
    // to protect the user information and conversation history
    signature: window.gon.helpscoutBeaconSignature
  }
}

function getOptions() {
  if ($("body.training").length) {
    return {
      color: "#3A5062",
      labels: I18n.t("js.helpscout.trainer.labels")
    }
  } else if ($("body.pricing").length) {
    return {
      color: "#3A5062",
      hideFABLabelOnMobile: true,
      display: {
        style: "iconAndText",
        text: I18n.t("js.helpscout.text"),
        textAlign: "right",
        iconImage: "message",
        position: "left"
      }
    }
  }
  return null
}

export default helpscoutLoader
