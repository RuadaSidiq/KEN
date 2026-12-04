/* global I18n */

import ajax from "../ajax"
import urlHelper from "../url_helper"
import helpscoutBeacon from "../helpscout_beacon"
import modal from "../modal"
import cookiebot from "../cookiebot"
import {Controller} from "@hotwired/stimulus"

class HelpscoutController extends Controller {
  connect() {
    if (window.gon.currentUser?.messageWaiting) {
      this.openMessageWaitingNotification()
    }
    const hash = urlHelper.getHash()
    if (hash.match(/contact_.*/)) this.openBeacon()
    if (hash.match(/helpscout_docs\/(.*)/)) this.openDocs()
  }

  async openBeacon(e) {
    if (!cookiebot.hasUserConsent()) {
      modal("#cookie_consent_modal")
      return
    }

    const payload = e?.params?.payload || {}
    const beaconText = e?.currentTarget?.dataset?.helpscoutBeaconText || ""
    const url = e ? e.currentTarget.href : window.location.href
    if (url?.match("contact_us")) payload.ask = true

    try {
      const Beacon = await helpscoutBeacon(payload)
      Beacon("prefill", {text: beaconText})
      Beacon("open")
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(error)
      if (e?.target?.href) window.location.href = e.target.href
    }
  }

  async openDocs(e) {
    const url = e ? e.currentTarget.href : window.location.href
    const match = url?.match(/helpscout_docs\/(.*)/)
    // for now, we only have one type of doc, but in future we can add a switch
    if (match && match[1] !== "payment_problems") return

    const Beacon = await helpscoutBeacon({})
    // opens the payment problems helpscout doc
    Beacon("article", I18n.t("js.payment.errors.payment_problems_doc_id"))
    Beacon("open")
  }

  async openMessageWaitingNotification() {
    const Beacon = await helpscoutBeacon()
    Beacon("on", "open", () =>
      ajax.post(window.gon.hideMessageWaitingPath)
    )
    Beacon("navigate", "/previous-messages/")
    Beacon("config", {
      hideFABLabelOnMobile: true,
      display: {
        style: "iconAndText",
        text: I18n.t("js.helpscout.message_waiting"),
        textAlign: "right",
        iconImage: "beacon",
        position: "right"
      }
    })
  }
}

export default HelpscoutController
