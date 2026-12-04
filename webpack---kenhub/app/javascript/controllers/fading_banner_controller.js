import {Controller} from "@hotwired/stimulus"

class FadingBannerController extends Controller {
  connect() {
    if (document.querySelector(".trial-ending-banner")) return

    this.init()
  }

  disconnect() {
    clearTimeout(this.timeout)
  }

  init() {
    this.timeout = setTimeout(() => this.show(), 5 * 1000)
  }

  show() {
    if (this.bannerIsHidden) return

    this.element.classList.add("fading-banner-promote")
  }

  hide() {
    this.element.classList.remove("fading-banner-promote")
    this.bannerIsHidden = true
    clearTimeout(this.timeout)
  }
}

export default FadingBannerController
