import {Controller} from "@hotwired/stimulus"
import vimeoBackground from "../vimeo_background"
import lazyLoader from "../lazy_loader"
import cookiebot from "../cookiebot"
import modal from "../modal"

class BackgroundVideoController extends Controller {
  static values = {vimeoId: String}
  static targets = ["video", "overlay"]

  connect() {
    this.waitForConsent()
  }

  async waitForConsent() {
    if (!this.hasVideoTarget) return

    await cookiebot.userGaveConsent()
    // bottomMargin 0 because a hero sits at the top of the page: there is
    // nothing to load ahead of
    lazyLoader.add(this.videoTarget, () => this.start(), {bottomMargin: "0px"})
  }

  play() {
    if (!cookiebot.hasUserConsent()) {
      modal("#cookie_consent_modal")
      return
    }

    this.start()
  }

  start() {
    if (this.started) return

    this.started = true
    vimeoBackground.init(
      this.videoTarget,
      {vimeoId: this.vimeoIdValue},
      () => this.hideOverlay()
    )
  }

  // Once the clip is playing there is nothing left to press, so the button goes
  // rather than sitting over the video it already started.
  hideOverlay() {
    if (this.hasOverlayTarget) this.overlayTarget.hidden = true
  }
}

export default BackgroundVideoController
