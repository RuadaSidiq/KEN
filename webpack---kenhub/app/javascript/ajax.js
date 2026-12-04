import refreshAuthenticityToken, {expireAuthenticityToken} from
  "./refresh_authenticity_token"
import serializeParams from "./serialize_params"
import keysToCamel from "./keys_to_camel"
import {v4 as uuidv4} from "uuid"

const ajax = {
  post: (url, data, options = {}) =>
    fetchWithBody(url, "POST", data, options),
  put: (url, data, options = {}) =>
    fetchWithBody(url, "PUT", data, options),
  delete: (url, options = {}) =>
    fetchWithBody(url, "DELETE", null, options),
  get: (url, data, options = {}) => {
    if (data) url = `${url}?${serializeParams(data)}`
    url = addApiVersionToUrl(url)
    const {trackErrors, ...fetchOptions} = options
    const headers = {"Content-Type": "application/json"}
    return fetch(url, {headers, ...fetchOptions})
      .catch(handleConnectionFailure)
      .then((response) =>
        handleResponse(response, {method: "GET"}, trackErrors !== false))
  },
  getTurboStream: (url, options = {}) => {
    options = {headers: {Accept: "text/vnd.turbo-stream.html"}, ...options}
    return fetch(url, options)
      .catch(handleConnectionFailure)
      .then(response => response.text())
  }
}

// options.keepalive lets the browser finish the request after the page is
// left; options.trackErrors = false keeps 5xx responses out of Rollbar;
// options.csrf = false skips the token for endpoints Rails never sees, so
// the request starts right away instead of after the token fetch
async function fetchWithBody(url, method, data, options = {}) {
  url = addApiVersionToUrl(url)
  const body = data && JSON.stringify(data)
  const defaultHeaders = await ajaxHeaders({csrf: options.csrf !== false})
  const headers = {...defaultHeaders, ...(options.headers || {})}
  const fetchOptions = {method, headers, body}
  if (options.keepalive) fetchOptions.keepalive = true
  const response = await fetchWithHeaders(url, fetchOptions)
  return handleResponse(response, fetchOptions, options.trackErrors !== false)
}

function addApiVersionToUrl(url) {
  url = new URL(url, window.location)
  url.searchParams.set("version", 2)
  return url.toString()
}

async function fetchWithHeaders(url, options) {
  try {
    return await fetch(url, options)
  } catch (error) {
    return handleConnectionFailure(error)
  }
}

export async function ajaxHeaders({csrf = true} = {}) {
  const headers = {
    "Content-Type": "application/json",
    "Idempotency-Key": uuidv4(),
    Accept: "application/json"
  }
  if (csrf) headers["X-CSRF-Token"] = await refreshAuthenticityToken()
  return headers
}

// inspired by https://gist.github.com/odewahn/5a5eeb23279eed6a80d7798fdb47fe91
// Raise an exception to reject the promise and trigger the outer .catch()
// handler. By default, an error response status (4xx, 5xx) does NOT cause the
// promise to reject!
function handleResponse(response, options, trackErrors = true) {
  // the server has already answered when reading the body fails, so the error
  // keeps its status and does not look like a request that never arrived
  return response.text().catch((e) =>
    Promise.reject(Object.assign(e, {status: response.status}))
  ).then((text) => {
    let data
    try {
      data = text && JSON.parse(text)
      data = keysToCamel(data)
    } catch {
      return rejectResponse(response, text, options, trackErrors)
    }
    if (response.ok) return data
    if (isJsonObject(data)) {
      return Promise.reject(withStatus(data, response.status))
    }
    return rejectResponse(response, text, options, trackErrors)
  })
}

// Rejects with an Error carrying the status when the body is not JSON or, on
// an error response, not an object (empty, null, a bare string)
function rejectResponse(response, text, options, trackErrors) {
  const error = response.ok ?
    TypeError("fetch did not return a valid JSON response") :
    Error(`Ajax ${options.method} error (${response.status})`)
  error.status = response.status
  // Only track 5xx errors, not 4xx client errors
  if (trackErrors && (response.ok || response.status >= 500)) {
    trackError(error, response, text, options)
  }
  // removes cached promise for CSRF token if the server responds with 422
  if (response.status === 422) expireAuthenticityToken()
  return Promise.reject(error)
}

function isJsonObject(data) {
  return data !== null && typeof data === "object"
}

// a JSON error body keeps its shape for the callers that read it, the status
// rides along hidden from enumeration (and an own "status" key wins)
function withStatus(data, status) {
  if (!Object.hasOwn(data, "status")) {
    Object.defineProperty(data, "status", {value: status, enumerable: false})
  }
  return data
}

// status 0 marks a request that never got a response, like XMLHttpRequest
function handleConnectionFailure(e) {
  const error = e instanceof Error ? e : new Error(e)
  error.status = 0
  return Promise.reject(error)
}

const MAX_RESPONSE_DATA = 1000

// 520-526 are Cloudflare's pages for an origin it could not reach; Grafana
// alerts on them per colo, and the browser report adds nothing actionable
function isCloudflareOriginError(status) {
  return status >= 520 && status <= 526
}

// Rails sets X-Request-Id on every response, so a 5xx without one came from
// the edge (Cloudflare, ALB) and is covered by the same alerts
function isEdgeError(response) {
  return isCloudflareOriginError(response.status) ||
    (response.status >= 500 && !response.headers?.get("x-request-id"))
}

// only the method from options: headers carry the CSRF token and the body can
// hold user input such as emails, and Rollbar scrubs neither
function trackError(error, response, data, options) {
  if (!response.status) return
  // also keeps the deliberately skipped ones from coming back as uncaught
  window.Rollbar.markReported(error)
  if (isEdgeError(response)) return

  window.Rollbar.warn(error, {
    status: response.status,
    ajaxUrl: response.url,
    method: options.method,
    requestId: response.headers?.get("x-request-id"),
    cfRay: response.headers?.get("cf-ray"),
    responseData: data?.slice(0, MAX_RESPONSE_DATA)
  })
}

export default ajax
