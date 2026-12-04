// inspired by
// https://googlechrome.github.io/samples/service-worker/custom-offline-page/
import i18n from "../../config/i18n.yml"

/* global OFFLINE_PAGES_REVISION */
const CACHE_NAME = `kenhub-v2-${OFFLINE_PAGES_REVISION}`

function onInstall(event) {
  return event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(i18n.locales.map((locale) => `/offline_v2_${locale}.html`))
    )
  )
}

// removes old cache when the new serviceworker is activeted
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keyList) =>
      Promise.all(keyList.map((key) =>
        key !== CACHE_NAME ? caches.delete(key) : undefined
      ))
    )
  )
})

function onFetch(event) {
  const {url, method} = event.request
  // Don't handle non-GET requests because it creates an error when returning
  // to a page that was rendered by a POST request
  if (method !== "GET") return null
  // Return if request url protocol isn't http or https
  if (!url.match(/^(http|https):\/\//i)) return null
  // bypasses requests to outside domains
  if (new URL(url).origin !== location.origin) return null
  if (event.request.destination !== "document") return null

  return event.respondWith(
    fetch(event.request).catch(() =>
      caches.match(`/offline_v2_${currentLocale(url)}.html`)
    )
  )
}

function currentLocale(url) {
  const locale = url.split("/")[3]
  if (i18n.locales.includes(locale)) return locale
  return "en"
}

self.addEventListener("install", onInstall)
self.addEventListener("fetch", onFetch)
