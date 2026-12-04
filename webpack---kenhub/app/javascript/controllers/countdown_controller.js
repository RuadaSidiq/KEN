import {Controller} from "@hotwired/stimulus"
import {createRoot} from "react-dom/client"
import {StructuredTickingClock} from "../components/ticking_clock"
import React from "react"

class CountdownController extends Controller {
  static values = {
    targetTime: {type: String, default: null},
    format: {type: String, default: "inline"},
    showDays: {type: Boolean, default: false}
  }

  connect() {
    if (this.formatValue === "structured") {
      this.renderStructuredComponent()
    } else {
      this.updateCountdown()
      this.interval = setInterval(() => this.updateCountdown(), 1000)
    }
  }

  disconnect() {
    clearInterval(this.interval)
    this.root?.unmount()
  }

  getTargetTime() {
    // If a target time is explicitly provided, use it
    if (this.targetTimeValue) {
      return new Date(this.targetTimeValue).getTime()
    }

    // Otherwise, calculate end of day in user's timezone
    const now = new Date()
    const endOfDay = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      23,
      59,
      59,
      999
    )
    return endOfDay.getTime()
  }

  hideBanner() {
    const offerSection =
      this.element.closest(".limited-time-offer") ||
      this.element.closest(".pricing-offer") ||
      this.element.closest(".pricing-discount-banner") ||
      this.element.closest(".coupon-countdown-banner") ||
      this.element.closest(".sale-header-banner")
    if (offerSection) {
      offerSection.classList.add("hidden")
    }
  }

  renderStructuredComponent() {
    const endTime = this.getTargetTime()
    this.root = createRoot(this.element)
    this.root.render(
      <StructuredTickingClock
        endTime={endTime}
        showDays={this.showDaysValue}
        onExpired={() => this.hideBanner()}
      />
    )
  }

  updateCountdown() {
    const targetTime = this.getTargetTime()
    const now = new Date().getTime()
    const difference = targetTime - now

    if (difference <= 0) {
      clearInterval(this.interval)
      this.hideBanner()
      return
    }

    const hours = Math.floor(difference / (1000 * 60 * 60))
    const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
    const seconds = Math.floor((difference % (1000 * 60)) / 1000)

    this.element.innerHTML = `
      ${hours}<span>h</span>
      ${minutes}<span>m</span>
      ${seconds}<span>s</span>
    `
  }
}

export default CountdownController
