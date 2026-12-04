import mobileDeviceCheck from "../mobile_detection"
import {Controller} from "@hotwired/stimulus"
import modal from "../modal"
import {
  canShowFreeHourClock,
  freeHourTimeLeft,
  freeHourEndTime
} from "../user_free_hour_time"
import {createRoot} from "react-dom/client"
import {SimpleBigTickingClock} from "../components/ticking_clock"
import React from "react"
import userSettings from "../user_settings"
import ModalProvider from "../modal_provider"
import RegistrationModal from "../components/registration_modal"
import BounceModalRegistrationWall from
  "../components/bounce_modal_registration_wall"

let hasBeenSeen = false
let trialBounceModalShown = false
const TRIAL_BOUNCE_STORAGE_KEY = "trial_bounce_modal_dismissals"
const TRIAL_BOUNCE_MODAL_DELAY = 5 * 60 * 1000

class BounceModalController extends Controller {
  static targets = ["freeHourClock"]

  connect() {
    if (mobileDeviceCheck()) return

    // Use mouseout (not mouseleave) because Safari doesn't reliably fire
    // mouseleave on document when the cursor moves to browser chrome.
    // mouseout bubbles, so we filter with relatedTarget to only act when
    // the mouse actually leaves the document (not just moves between elements).
    this._boundCallback = this._callback.bind(this)
    document.addEventListener("mouseout", this._boundCallback)
  }

  disconnect() {
    document.removeEventListener("mouseout", this._boundCallback)
  }

  _callback(e) {
    // Ignore mouseout events that are just moving between child elements —
    // only act when the mouse has left the document entirely.
    // Safari may report relatedTarget as non-null (e.g., the <html> element)
    // when the mouse leaves the viewport. We use document.body.contains()
    // because it returns false for ancestors of <body> (like <html>), which
    // correctly handles Safari's behavior.
    if (e.relatedTarget !== null) {
      if (e.relatedTarget instanceof Node &&
          document.body.contains(e.relatedTarget)) {
        return
      }
    }

    if (document.body.classList.contains("modal-open")) return
    // will bounce the pop up when mouse is leaving the page
    // adapted from https://github.com/carlsednaoui/
    // bounce-exchange-alternative/blob/master/source/ouibounce.js#L2-L16
    if (e.clientY >= 5 || document.querySelector(".modal.in")) return

    if (this.element.id === "trial_bounce_modal") {
      this.showTrialBounceModal()
    } else if (this.element.id === "bounce_modal" && !hasBeenSeen) {
      this.showRegistrationBounceModal()
    }
  }

  // also called from application#openRegistrationBounceModal (lead magnet
  // banner); either way the exit-intent modal is not shown again afterwards
  showRegistrationBounceModal() {
    hasBeenSeen = true
    this.element.dataset.leadMagnet = "basics_labeling_diagram"
    this.modalRoot?.unmount()
    this.modalRoot = createRoot(this.element)
    this.modalRoot.render(
      <ModalProvider>
        <RegistrationModal
          isOpen={true}
          source="bounce modal"
          className="modal-registration bounce-modal"
          onClose={() => {
            delete this.element.dataset.leadMagnet
            this.modalRoot?.unmount()
            this.modalRoot = null
          }}
          leftColumnContent={<BounceModalRegistrationWall />}
        />
      </ModalProvider>
    )
  }

  freeHourClockTargetConnected() {
    if (!canShowFreeHourClock()) return

    this.clockRoot = createRoot(this.freeHourClockTarget)
    this.clockRoot.render(<SimpleBigTickingClock endTime={freeHourEndTime()} />)
  }

  freeHourClockTargetDisconnected() {
    this.clockRoot?.unmount()
    this.clockRoot = null
  }

  shouldShowTrialBounceModal() {
    if (trialBounceModalShown) return false
    if (!this.isEligibleForTrialBounce()) return false
    if (!window.gb?.isOn("trial_bounce_modal")) return false

    return this.hasPassedMuteDuration()
  }

  isEligibleForTrialBounce() {
    const user = window.gon?.currentUser
    if (!user || user.role !== "free_hour") return false

    const startedAt = user.freeHourStartedAt
    if (!startedAt) return false

    const timeSinceStart = Date.now() - (startedAt * 1000)
    if (timeSinceStart < TRIAL_BOUNCE_MODAL_DELAY) return false

    return freeHourTimeLeft(user) > 0
  }

  showTrialBounceModal() {
    if (!this.shouldShowTrialBounceModal()) return

    trialBounceModalShown = true
    modal("#trial_bounce_modal")

    const modalElement = document.getElementById("trial_bounce_modal")
    if (modalElement) {
      modalElement.addEventListener("hide", () => {
        this.recordTrialBounceModalDismissal()
      }, {once: true})
    }
  }

  hasPassedMuteDuration() {
    const data = userSettings.get(TRIAL_BOUNCE_STORAGE_KEY) || {}

    if (!data.lastDismissedAt) return true

    const dismissalCount = data.count || 0
    const lastDismissedAt = data.lastDismissedAt
    const timeSinceDismissal = Date.now() - lastDismissedAt

    // Progressive muting: 5min, 10min, 20min, 40min, etc. (doubles each time)
    const muteDuration = 5 * 60 * 1000 * Math.pow(2, dismissalCount - 1)
    return timeSinceDismissal >= muteDuration
  }

  recordTrialBounceModalDismissal() {
    const data = userSettings.get(TRIAL_BOUNCE_STORAGE_KEY) || {}

    userSettings.set(TRIAL_BOUNCE_STORAGE_KEY, {
      count: (data.count || 0) + 1,
      lastDismissedAt: Date.now()
    })
  }
}

export default BounceModalController
