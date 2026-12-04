// Safari masks extension content scripts as webkit-masked-url://, the other
// browsers expose their own scheme.
const EXTENSION_SCHEMES = [
  "webkit-masked-url:",
  "chrome-extension:",
  "moz-extension:",
  "safari-web-extension:",
  "safari-extension:"
]

// hostSafeList keeps an item as soon as any frame is ours, so an extension
// throwing inside a listener our code triggered still gets reported. Only the
// innermost frame counts, so our own errors are kept even when they unwind
// through an extension.
function thrownByBrowserExtension(item) {
  const trace = item?.body?.trace_chain?.[0] || item?.body?.trace
  const frames = trace?.frames

  if (!frames?.length) return false

  const {filename} = frames[frames.length - 1]

  if (typeof filename !== "string") return false

  return EXTENSION_SCHEMES.some((scheme) => filename.startsWith(scheme))
}

export default thrownByBrowserExtension
