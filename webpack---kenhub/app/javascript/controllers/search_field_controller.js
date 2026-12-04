import {Controller} from "@hotwired/stimulus"

class SearchFieldController extends Controller {
  static targets = ["field"]
  static values = {forArticles: Boolean}

  connect() {
    this.callback = this.onBeforeRender.bind(this)
    document.addEventListener("turbo:before-render", this.callback)
  }

  disconnect() {
    document.removeEventListener("turbo:before-render", this.callback)
  }

  openSearchPage() {
    if (this.searchWasTriggered) return

    this.searchWasTriggered = true
    window.Turbo.visit(window.gon.searchPath)
  }

  onBeforeRender() {
    if (!this.searchWasTriggered) return
    if (window.location.pathname !== window.gon.searchPath) return

    const url = new URL(window.gon.searchPath, window.location)
    const q = this.fieldTarget.value
    if (q) url.searchParams.set("q", q)
    if (this.forArticlesValue) {
      url.searchParams.set("forArticles", "true")
    }
    this.searchWasTriggered = false
    window.history.replaceState(window.history.state, null, url)
  }
}

export default SearchFieldController
