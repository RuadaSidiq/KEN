import storage from "../storage"
import {GrowthBook} from "@growthbook/growthbook"
import growthbookTrackingPlugin from "./growthbook_tracking_plugin"
import {genUUID, readCookie} from "../helper"
import pageLoad from "../page_load"
import ajax from "../ajax"

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function initGrowthBook() {
  window.deviceId = getDeviceId()
  window.gb = new GrowthBook({
    apiHost: "https://cdn.growthbook.io",
    clientKey: window.gon.growthbookClientKey,
    enableDevMode: window.gon.railsEnv !== "production",
    plugins: [
      growthbookTrackingPlugin({
        ingestorHost: "https://www.kenhub.com",
        disabled: !window.gon.enableGrowthbookTracking
      })
    ],
    attributes: {
      path: window.location.pathname,
      userId: window.gon.currentUser?.userId,
      deviceId: window.deviceId,
      // eslint-disable-next-line camelcase
      device_id: window.deviceId,
      deviceType:
        window.navigator.userAgent.match(/Mobi/) ? "mobile" : "desktop",
      landingPageType: window.gon.tracking?.landing,
      country: window.gon.geoipCountry,
      locale: window.gon.locale,
      environment: window.gon.railsEnv
    }
  })

  pageLoad.onReady(() => {
    window.gb.setURL(window.location.href)
    window.gb.setAttributes({
      ...window.gb.getAttributes(),
      path: window.location.pathname,
      landingPageType: window.gon.tracking?.landing
    })
  })

  window.gb.initSync({payload: getPayload()})
}

function getPayload() {
  const payloadElement = document.getElementById("growthbook_payload")
  if (!payloadElement) return null

  return JSON.parse(payloadElement.textContent)
}

function getDeviceId() {
  // whatever the server put here is exactly what it bucketed this request
  // with, so it is adopted unfiltered: dropping it is what would make the
  // two sides disagree. Storing it is what keeps the account's id once the
  // user signs out again, instead of syncing the pre-login one back
  if (window.gon.deviceId) {
    if (isUUID(window.gon.deviceId)) {
      storage.set("device_id", window.gon.deviceId)
    }
    return window.gon.deviceId
  }

  const cookieDeviceId = getDeviceIdCookie()
  let uuid = storage.get("device_id")
  let minted = false
  if (!isUUID(uuid)) {
    // on a first visit to an uncached page the server already minted the
    // cookie and bucketed its experiments with it, so we adopt that id
    // instead of minting a second one. A stored non-UUID is dropped: the
    // server rejects it, so it could never become the shared id
    uuid = cookieDeviceId || genUUID()
    minted = !cookieDeviceId
    storage.set("device_id", uuid)
  }

  // localStorage is the lasting id: the server is told whenever its cookie
  // differs (none yet on cached pages, cleared cookies, a failed sync)
  if (uuid !== cookieDeviceId) syncDeviceIdToServer(uuid, minted)

  return uuid
}

// set by the server (DeviceId concern), which also only accepts UUIDs. They
// contain nothing URL-encoded, so the raw value is used
function getDeviceIdCookie() {
  const value = readCookie("kh_device_id")
  return isUUID(value) ? value : null
}

function isUUID(value) {
  return typeof value === "string" && UUID_REGEX.test(value)
}

// a minted id has nothing behind it, so the server answers with the one it
// already holds (a cached first page cannot see the migrated cookie yet).
// Only stored: re-bucketing here would flip variants mid-page
function syncDeviceIdToServer(deviceId, minted) {
  ajax.put("/device_id", {deviceId, minted})
    .then((data) => {
      if (isUUID(data?.deviceId)) storage.set("device_id", data.deviceId)
    })
    .catch(() => {})
}

export {getDeviceId}

export default initGrowthBook
