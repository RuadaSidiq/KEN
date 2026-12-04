import {Controller} from "@hotwired/stimulus"
import ajax from "../ajax"

// CDN-cached pages are shared by every visitor, so the sale banner of a
// visitor whose session holds a running coupon is fetched after load. The
// server sets the cookie only for those visitors.
class SaleBannerController extends Controller {
  static values = {url: String}

  async connect() {
    if (!/(?:^|;\s*)kh_sale_banner=1(?:;|$)/.test(document.cookie)) return

    try {
      // empty when the countdown is over
      const data = await ajax.get(this.urlValue)
      // a Turbo visit may have replaced the page while the request ran
      if (!data?.html || !this.element.isConnected) return

      this.hideAnnouncement()
      this.element.outerHTML = data.html
    } catch {
      // no banner beats a broken page
    }
  }

  // the announcement yields to a running sale, as on server-rendered pages
  hideAnnouncement() {
    document
      .querySelector(".announcement-banner[data-controller~='dismissable']")
      ?.setAttribute("data-dismissable-hidden-value", "true")
  }
}

export default SaleBannerController
