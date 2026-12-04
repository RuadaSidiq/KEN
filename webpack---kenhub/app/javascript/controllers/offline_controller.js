import {Controller} from "@hotwired/stimulus"
import "offline-js/js/offline"

class OfflineController extends Controller {
  static targets = ["offlineMessage", "onlineMessage"]

  connect() {
    window.Offline.on("down", () => this.showOfflineMessage())
    window.Offline.on("up", () => this.showOnlineMessage())

    // Listen for custom event to hide offline message
    this.handleHideOfflineEvent = this.showOfflineMessage.bind(this)
    document.addEventListener(
      "kenhub:show_offline_message",
      this.handleHideOfflineEvent
    )
  }

  disconnect() {
    clearTimeout(this.timeout)
    window.Offline.off("down")
    window.Offline.off("up")
    document.removeEventListener(
      "kenhub:show_offline_message",
      this.handleHideOfflineEvent
    )
  }

  showOfflineMessage() {
    this.offlineMessageTarget.classList.remove("hide")
    this.offlineMessageTarget.classList.add("active")
  }

  hideOfflineMessage() {
    this.offlineMessageTarget.classList.remove("active")
    this.offlineMessageTarget.classList.add("hide")
  }

  showOnlineMessage() {
    this.hideOfflineMessage()
    this.onlineMessageTarget.classList.remove("hide")
    this.onlineMessageTarget.classList.add("active")
    this.timeout = setTimeout(() => this.hideOnlineMessage(), 3000)
  }

  hideOnlineMessage() {
    this.onlineMessageTarget.classList.add("hide")
    this.onlineMessageTarget.classList.remove("active")
  }
}

export default OfflineController
