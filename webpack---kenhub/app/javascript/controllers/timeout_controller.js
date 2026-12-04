import {Controller} from "@hotwired/stimulus"
import intervals from "../intervals"

class TimeoutController extends Controller {
  static targets = ["timer"]
  static values = {
    startingTime: Number,
    duration: Number
  }

  async connect() {
    this.interval = intervals.set(() => this.calcTimeLeft(), 1000)
  }

  disconnect() {
    clearInterval(this.interval)
  }

  calcTimeLeft() {
    if (!this.hasTimerTarget) return

    const now = Math.floor(Date.now() / 1000)
    const startingTime = this.startingTimeValue
    const elapsedTime = now - startingTime
    const remainingTime = Math.max(this.durationValue - elapsedTime, 0)
    const minutes = String(Math.floor(remainingTime / 60)).padStart(2, "0")
    const seconds = String(remainingTime % 60).padStart(2, "0")
    this.timerTarget.textContent = `${minutes}:${seconds}`
  }
}

export default TimeoutController
