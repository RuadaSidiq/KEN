import React from "react"
import {createRoot} from "react-dom/client"
import {Controller} from "@hotwired/stimulus"
import {freeHourTimeLeft} from "../user_free_hour_time"
import BenefitCards from "../components/gated_signup_trial/benefit_cards"

class FreeHourController extends Controller {
  static targets = ["clock", "cards"]

  connect() {
    this.cardsRoot = createRoot(this.cardsTarget)
    this.cardsRoot.render(<BenefitCards checked />)
    this.render()
    this.interval = setInterval(() => this.render(), 1000)
  }

  disconnect() {
    clearInterval(this.interval)
    this.cardsRoot.unmount()
  }

  render() {
    const seconds = Math.max(0, Math.floor(freeHourTimeLeft() / 1000))
    const minutes = String(Math.floor(seconds / 60)).padStart(2, "0")
    const rest = String(seconds % 60).padStart(2, "0")
    this.clockTarget.textContent = `${minutes}:${rest}`
  }
}

export default FreeHourController
