// based on https://github.com/growthbook/growthbook/blob/
// 019007b99b0a0c36e0c42b3dce3b3c8272103482/packages/sdk-js/src/plugins/
// growthbook-tracking.ts
import ajax from "../ajax"

function parseAttributes(attributes) {
  const {userId, deviceId, ...context} = attributes

  return {context, topLevel: {userId, deviceId}}
}

function getEventPayload({eventName, eventProperties, attributes}) {
  const {context, topLevel} = parseAttributes(attributes || {})

  return {
    eventName,
    ...topLevel,
    eventProperties,
    context
  }
}

// Pauses before the second and third attempt. Only transient failures are
// retried: no response at all (status 0) or a 5xx from Cloudflare or the
// ingestor. A 4xx would fail the same way again.
const DEFAULT_RETRY_DELAYS = [1000, 3000]

function isTransient(error) {
  return error?.status === 0 || error?.status >= 500
}

// a 2xx whose body got lost or was not JSON: the ingestor stored the event
function isDelivered(error) {
  return error?.status >= 200 && error?.status < 300
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function track({clientKey, ingestorHost, event, retryDelays}) {
  if (!event) return

  const url = `${ingestorHost}/experiments/events`
  const options = {
    headers: {
      "Content-Type": "application/json",
      "X-GrowthBook-Client-Key": clientKey
    },
    // the event still goes out when the user leaves the page mid-request,
    // and nginx hands it to the ingestor, so no Rails CSRF token is needed
    keepalive: true,
    csrf: false,
    // a single failed attempt is not worth a Rollbar warning
    trackErrors: false
  }

  for (let attempt = 0; ; attempt++) {
    try {
      await ajax.post(url, event, options)
      return
    } catch (e) {
      if (isDelivered(e)) return
      if (isTransient(e) && attempt < retryDelays.length) {
        await sleep(retryDelays[attempt])
        continue
      }
      window.Rollbar?.info("GrowthBook event not delivered", {
        eventName: event.eventName,
        status: e?.status,
        attempts: attempt + 1
      })
      return
    }
  }
}

const EVENT_EXPERIMENT_VIEWED = "experiment_viewed"
const EVENT_FEATURE_EVALUATED = "feature_used"

class GrowthBookTrackingPlugin {
  constructor(options = {}) {
    this.clientKey = options.clientKey
    this.ingestorHost = options.ingestorHost || ""
    this.eventFilter = options.eventFilter
    this.dedupe = options.dedupe !== false
    this.disabled = !!options.disabled
    this.retryDelays = options.retryDelays || DEFAULT_RETRY_DELAYS
    this.growthbook = null

    // Simple deduplication cache
    this.dedupeCache = new Set()
    this.maxCacheSize = 100
  }

  createDedupeKey(eventName, properties) {
    if (!this.dedupe) return null

    // Only dedupe specific event types
    if (eventName === EVENT_EXPERIMENT_VIEWED) {
      return `exp:${properties.experiment_id}:${properties.variation_id}`
    }
    if (eventName === EVENT_FEATURE_EVALUATED) {
      return `feat:${properties.feature_id}`
    }

    return null
  }

  handleEvent = async(eventName, eventProperties, userContext) => {
    const data = {
      eventName,
      eventProperties,
      attributes: userContext.attributes || {}
    }

    // Apply event filter if provided
    if (this.eventFilter && !this.eventFilter(data)) return

    // Check for duplicates
    const dedupeKey = this.createDedupeKey(eventName, eventProperties)
    if (dedupeKey && this.dedupeCache.has(dedupeKey)) return

    // Add to dedupe cache
    if (dedupeKey) {
      this.dedupeCache.add(dedupeKey)
      // Simple cache size management
      if (this.dedupeCache.size > this.maxCacheSize) {
        const firstKey = this.dedupeCache.values().next().value
        this.dedupeCache.delete(firstKey)
      }
    }

    const event = getEventPayload(data)
    await track({
      clientKey: this.clientKey,
      ingestorHost: this.ingestorHost,
      event,
      retryDelays: this.retryDelays
    })
  }

  // Plugin interface methods
  onInit(growthbook) {
    this.growthbook = growthbook

    // Set up the client key from the GrowthBook instance if not provided
    if (!this.clientKey) {
      this.clientKey = growthbook.getClientKey()
    }

    // Set the event logger
    if (this.disabled) {
      growthbook.setEventLogger(() => { })
    } else {
      growthbook.setEventLogger(this.handleEvent)
    }
  }

  // Clean up on plugin removal
  onDestroy() {
    // Clear the event logger
    if (this.growthbook) {
      this.growthbook.setEventLogger(null)
    }
  }
}

// Factory function to create the plugin
function trackingPlugin(options = {}) {
  return gb => {
    const plugin = new GrowthBookTrackingPlugin(options)
    plugin.onInit(gb)

    gb.onDestroy(() => {
      plugin.onDestroy()
    })
  }
}

export default trackingPlugin
