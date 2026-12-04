import {Controller} from "@hotwired/stimulus"
import modal from "../modal"
import userSettings from "../user_settings"
import {SimpleTickingClock} from "../components/ticking_clock"
import {freeHourTimeLeft, freeHourEndTime} from "../user_free_hour_time"
import {createRoot} from "react-dom/client"
import React from "react"

let modalHasBeenSeen = false
const MINUTE_THRESHOLD = 20

class TrialEndingController extends Controller {
  static targets = ["modalClock", "bannerClock", "banner"]
  static outlets = ["fading-banner"]

  connect() {
    const timeLeft = freeHourTimeLeft()
    if (timeLeft <= 0) return

    const msUntilThreshold = timeLeft - (MINUTE_THRESHOLD * 60 * 1000)
    if (msUntilThreshold <= 0 || window.gon.forceTrialEndingModal) {
      this.showModal()
    } else {
      this.initFadingBanners()
      this.timeout = setTimeout(() => {
        this.showModal()
      }, msUntilThreshold)
    }
  }

  initFadingBanners() {
    this.fadingBannerOutlets.forEach((outlet) => outlet.init())
  }

  hideFadingBanners() {
    this.fadingBannerOutlets.forEach((outlet) => outlet.hide())
  }

  showModal() {
    this.hideFadingBanners()
    const dismissed = userSettings.get("trial_ending_modal_dismissed")
    if (dismissed) {
      this.showBanner()
      return
    }
    if (modalHasBeenSeen) return

    if (this.hasModalClockTarget) {
      this.renderTickingClock(this.modalClockTarget)
    }
    modal("#trial_ending_modal")
    modalHasBeenSeen = true

    this.modalHideHandler = () => {
      this.onModalHide()
    }
    document.querySelector("#trial_ending_modal")
      .addEventListener("hide", this.modalHideHandler)
  }

  close() {
    userSettings.set("trial_ending_modal_dismissed", true)
    this.showBanner()
  }

  onModalHide() {
    userSettings.set("trial_ending_modal_dismissed", true)
    this.showBanner()
  }

  showBanner() {
    if (!this.hasBannerTarget) return

    for (const bannerClock of this.bannerClockTargets) {
      this.renderTickingClock(bannerClock)
    }
    this.hideOtherBanners()
    setTimeout(() => {
      if (this.hasBannerTarget) {
        this.bannerTarget.classList.add("fading-banner-promote")
      }
    }, 500)
  }

  hideOtherBanners() {
    document.querySelectorAll(".fading-banner-promote").forEach((banner) => {
      if (banner === this.bannerTarget) return

      banner.classList.remove("fading-banner-promote")
    })
  }

  hideBanner() {
    if (!this.hasBannerTarget) return

    this.bannerTarget.classList.remove("fading-banner-promote")
  }

  renderTickingClock(target) {
    createRoot(target).render(
      <SimpleTickingClock endTime={freeHourEndTime()} />
    )
  }

  disconnect() {
    clearTimeout(this.timeout)
    const modalElement = document.querySelector("#trial_ending_modal")
    if (modalElement && this.modalHideHandler) {
      modalElement.removeEventListener("hide", this.modalHideHandler)
    }
  }
}

export default TrialEndingController
