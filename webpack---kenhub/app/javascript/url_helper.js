import $ from "cash-dom"

export default {
  getHash: () => (new URL(window.location)).hash.slice(1),

  setHash: (param) => (window.location.hash = param),

  getQueryParams: () => {
    const entries = (new URL(window.location)).searchParams.entries()
    return Object.fromEntries(entries)
  },

  back: () => window.history.back(),

  redirect: (url) => window.location.replace(url),

  isSameDomain: (url) => {
    const hostName = (new URL(url, window.location)).hostname
    if (!hostName) return true
    return hostName === window.location.hostname
  },

  getHashAsElement: () => {
    const {hash} = window.location
    if (!hash) return null

    // look the id up ourselves instead of passing the hash to $() as a
    // selector: cash-dom parses any selector containing <...> as HTML and
    // runs inline handlers while doing so, and the fragment is whatever the
    // visitor was linked to.
    let id
    try {
      id = decodeURIComponent(hash.slice(1))
    } catch {
      // malformed percent-encoding
      return null
    }

    const element = document.getElementById(id)
    return element ? $(element) : null
  }
}
