function loadScript(url) {
  return new Promise((resolve, reject) => {
    const js = document.createElement("script")
    js.onload = resolve
    js.onerror = reject
    js.src = url
    document.head.appendChild(js)
  })
}

export default loadScript
