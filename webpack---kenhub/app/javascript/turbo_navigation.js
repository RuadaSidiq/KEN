// Turbo prefetches a link on hover, and the click can request the page
// again. For a visitor without a session both requests start one, and the
// form's CSRF token can belong to the session whose cookie lost. Pages with
// login or registration forms are therefore never prefetched.
const AUTH_PAGE = /^\/[a-z]{2}\/(login|register|registration-ebook)\/?$/

document.addEventListener("turbo:before-prefetch", event => {
  if (AUTH_PAGE.test(event.target.pathname)) event.preventDefault()
})
