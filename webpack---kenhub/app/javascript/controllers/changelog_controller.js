import screen from "../screen"
import signals from "../signals"
import {Controller} from "@hotwired/stimulus"

class ChangelogController extends Controller {
  static targets = ["badge"]

  async connect() {
    if (!this.hasBadgeTarget) return

    const id = this.badgeTarget.id
    // if the screen is mobile, we don't want to load the desktop changelog
    if (screen.isMdScreen() && id === "desktop_changelog") return
    // if the screen is desktop, we don't want to load the mobile changelog
    if (!screen.isMdScreen() && id === "mobile_changelog") return

    configureChangelog(this.badgeTarget.id)
    await loadChangelogWidget()
    this.badgeTarget.style.display = "block"
  }

  toggle(event) {
    event.stopPropagation()
    window.KH_CHANGELOG_API?.toggle()
  }

  disconnect() {
    // clearing the inner HTML of the badge target
    // to avoid the widget adding it more than once
    if (this.hasBadgeTarget) this.badgeTarget.innerHTML = ""
  }
}

function configureChangelog(badgeId) {
  window.KH_CHANGELOG = {
    selector: `#${badgeId}`,
    locale: window.gon.locale || "en",
    baseUrl: window.gon.changelogBaseUrl,
    callbacks: {
      onWidgetReady: () => {},
      onShowWidget: () => {
        signals.emit("kenhub.changelog_clicked")
      },
      onHideWidget: () => {}
    }
  }
}

function loadChangelogWidget() {
  if (window.__khcl_init) return Promise.resolve()
  return new Promise((resolve) => {
    const t = document.createElement("script")
    const s = document.getElementsByTagName("script")[0]
    t.async = true
    t.id = "kh-changelog"
    t.src = `${window.gon.changelogBaseUrl}/public/widget.js`
    t.onload = resolve
    return s.parentNode.insertBefore(t, s)
  })
}

export default ChangelogController
