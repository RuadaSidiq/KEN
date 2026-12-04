async function loadMedia(noscript) {
  // Handle jQuery/cash-dom objects
  if (noscript?.length !== undefined) {
    noscript = noscript[0]
  }

  // Return early if not a valid element
  if (!noscript || !(noscript instanceof Element)) return

  // If the element is not a noscript tag, try to find one inside it
  if (noscript.tagName !== "NOSCRIPT") {
    noscript = noscript.querySelector("noscript")
  }
  if (!noscript) return

  try {
    // .trim() because on some browsers the content can be "\n\n"
    // also innerHTML can return undefined
    const html = noscript.textContent?.trim() || noscript.innerHTML?.trim()
    if (!html) return

    const tempDiv = document.createElement("div")
    tempDiv.innerHTML = html
    const children = Array.from(tempDiv.children)
    if (children.length === 0) return

    noscript.replaceWith(...children)

    // Only wait for elements that actually load external resources
    const loadableElements = ["LINK", "SCRIPT", "IMG", "IFRAME"]
    const loadableChildren = children.filter(child =>
      loadableElements.includes(child.tagName)
    )
    // Wait for all loadable elements to finish loading
    await Promise.all(loadableChildren.map(waitForLoad))
  } catch (failure) {
    // a failed element has already reported itself, see waitForLoad
    if (failure instanceof Element) return

    report(new Error("Loading media failed"), noscript)
  }
}

// rejects with the element that failed
function waitForLoad(element) {
  return new Promise((resolve, reject) => {
    element.onload = () => resolve()
    element.onerror = () => {
      // not awaited, the status check must not hold up the page
      reportIfMissing(element)
      reject(element)
    }
  })
}

// onerror doesn't say why a load failed, so the URL is fetched again. Only a
// 404 is ours to fix; dropped connections and blocked requests are not.
async function reportIfMissing(element) {
  const url = element.currentSrc || element.src || element.href
  if (!url) return

  const response = await fetch(url, {cache: "no-store"}).catch(() => null)
  if (response?.status !== 404) return

  report(new Error("Loading media failed: 404"), element, {url})
}

function report(error, element, extra = {}) {
  // eslint-disable-next-line no-console
  console.error(error, element)
  window.Rollbar.warn(error, {html: element.outerHTML, ...extra})
}

export default loadMedia
