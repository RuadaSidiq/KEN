import ajax from "./ajax"

let promise = null
let refetching = null

function refreshAuthenticityToken() {
  if (promise) return promise

  promise = ajax.get("/authenticity_token")
    .then(updateAuthenticityToken)
    .catch(() => {
      promise = null
    })
  return promise
}

// fetches a new token even when one was fetched before. Turbo's hover
// prefetch and the click can start two sessions at once, and only the last
// cookie survives, so a form refetches the token right before it submits.
// It waits for a request in flight, as that answer sets the cookie too
export function refetchAuthenticityToken() {
  if (refetching) return refetching

  refetching = refetchAfter(promise).finally(() => {
    refetching = null
  })
  return refetching
}

function refetchAfter(pending) {
  if (!pending) return refreshAuthenticityToken()

  return pending.then(() => {
    // the pending request failed and another one started since
    if (promise && promise !== pending) return promise

    promise = null
    return refreshAuthenticityToken()
  })
}

// refreshing the meta headers + all form inputs
// (also see https://github.com/rails/jquery-ujs)
function updateAuthenticityToken({token}) {
  const meta = document.querySelector("meta[name='csrf-token']")
  meta?.setAttribute("content", token)
  const inputs =
    document.querySelectorAll("form input[name='authenticity_token']")
  for (const input of inputs) {
    input.setAttribute("value", token)
  }
  return token
}

// after a 422 the next request fetches a new token; a refetch in flight
// fetches one already, and dropping it would start a second request
export function expireAuthenticityToken() {
  if (!refetching) promise = null
}

// used be the tests to reset the promise
export function resetPromise() {
  promise = null
  refetching = null
}

export default refreshAuthenticityToken
