// for GI and testing in the browser console
import "../rollbar_loader"
import "../experiments/init"
import pageLoad from "../page_load"
import loadMedia from "../load_media"

import "stylesheets/site/essential.scss"
import keysToCamel from "../keys_to_camel"
import {loadFonts, setCssVariables} from "../font_faces"

async function loadInit() {
  await loadApplicationCss()
  await loadFonts()
  setCssVariables()
  pageLoad.onReady(loadApplicationCss)
  return import(/* webpackChunkName: "init" */ "init").catch(e => {
    const noticeElement = document.querySelector("#offline_messages .notice")
    if (noticeElement) noticeElement.style.display = "block"
    // eslint-disable-next-line no-console
    console.error(e)
  })
}

function loadApplicationCss() {
  return loadMedia(document.getElementById("deferred_styles"))
}

window.addEventListener("load", loadInit)

// prevent the pwa install prompt for visitors
// https://web.dev/customize-install/
if (!window.gon.currentUser) {
  window.addEventListener("beforeinstallprompt", (e) => e.preventDefault())
}

// displays the page after the experiment code was executed
// has to be executed one execution cycle later because otherwise the
// experiments would still flicker
pageLoad.onReady(() => {
  document.documentElement.classList.remove("async-hide")

  // temporary fix for cached gon data
  window.gon = keysToCamel(window.gon)
  window.gon.searchAPIImagesPath = window.gon.searchApiImagesPath
  window.gon.galleryAPIImagesPath = window.gon.galleryApiImagesPath
  window.gon.reviewQuizAPIUserPath = window.gon.reviewQuizApiUserPath
})

// makes them accessible from the outside
export {default as storage} from "storage"
