const TURNSTILE_LOAD_FUNCTION = "cf__turnstileOnLoad"
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js"

let loadPromise = null
let state = "unloaded" // unloaded | loading | ready | error

function init() {
  if (state === "ready" && window.turnstile) {
    return Promise.resolve(window.turnstile)
  }

  if (state === "loading" && loadPromise) {
    return loadPromise
  }

  state = "loading"

  loadPromise = new Promise((resolve, reject) => {
    window[TURNSTILE_LOAD_FUNCTION] = () => {
      state = "ready"
      delete window[TURNSTILE_LOAD_FUNCTION]
      resolve(window.turnstile)
    }

    const script = document.createElement("script")
    const params = `onload=${TURNSTILE_LOAD_FUNCTION}&render=explicit`
    script.src = `${TURNSTILE_SRC}?${params}`
    script.async = true

    script.addEventListener("error", () => {
      state = "error"
      delete window[TURNSTILE_LOAD_FUNCTION]
      loadPromise = null
      reject(new Error("Failed to load Turnstile script"))
    })

    document.head.appendChild(script)
  })

  return loadPromise
}

export default init
