// sets the value in the --vh css custom property to the root of the document
function updateVirtualHeightCss() {
  document.documentElement.style.setProperty("--vh", `${window.innerHeight}px`)
}

window.addEventListener("resize", updateVirtualHeightCss)
updateVirtualHeightCss()
