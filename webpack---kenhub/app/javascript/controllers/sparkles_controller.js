import {Controller} from "@hotwired/stimulus"

export default class extends Controller {
  static values = {
    color: {type: String, default: "#FFFFFF"},
    minDelay: {type: Number, default: 300},
    maxDelay: {type: Number, default: 1200},
    durationMs: {type: Number, default: 750},
    initialCount: {type: Number, default: 3},
    startDelayMs: {type: Number, default: 0},
    burstCount: {type: Number, default: 3}
  }

  connect() {
    this.timeouts = []
    this.prefersReducedMotion = this.getReducedMotion()
    this.element.classList.add("sparkles-root")
    const childWrapper = document.createElement("span")
    childWrapper.className = "sparkles-child"
    while (this.element.firstChild) {
      childWrapper.appendChild(this.element.firstChild)
    }
    this.element.appendChild(childWrapper)
    if (this.prefersReducedMotion) return

    if (this.startDelayMsValue > 0) {
      const id = setTimeout(() => {
        for (let i = 0; i < this.burstCountValue; i++) {
          setTimeout(() => this.spawnSparkle(), i * 50)
        }
        this.scheduleNext()
      }, this.startDelayMsValue)
      this.timeouts.push(id)
    } else {
      for (let i = 0; i < this.initialCountValue; i++) this.spawnSparkle()
      this.scheduleNext()
    }
  }

  disconnect() {
    this.timeouts.forEach(id => clearTimeout(id))
    this.timeouts = []
    this.element.querySelectorAll(".sparkle-wrapper").forEach(n => n.remove())
  }

  scheduleNext() {
    const delay = this.random(this.minDelayValue, this.maxDelayValue)
    const id = setTimeout(() => {
      this.spawnSparkle()
      this.scheduleNext()
    }, delay)
    this.timeouts.push(id)
  }

  spawnSparkle() {
    const size = this.random(10, 20)
    const top = this.random(0, 90)
    const left = this.random(0, 90)

    const wrapper = document.createElement("span")
    wrapper.className = "sparkle-wrapper"
    wrapper.style.top = top + "%"
    wrapper.style.left = left + "%"

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
    svg.setAttribute("class", "sparkle-svg")
    svg.setAttribute("width", String(size))
    svg.setAttribute("height", String(size))
    svg.setAttribute("viewBox", "0 0 68 68")
    svg.setAttribute("fill", "none")

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path")
    path.setAttribute(
      "d",
      "M26.5 25.5C19.0043 33.3697 0 34 0 34C0 34 19.1013 35.3684 " +
      "26.5 43.5C33.234 50.901 34 68 34 68C34 68 36.9884 50.7065 " +
      "44.5 43.5C51.6431 36.647 68 34 68 34C68 34 51.6947 32.0939 " +
      "44.5 25.5C36.5605 18.2235 34 0 34 0C34 0 33.6591 17.9837 " +
      "26.5 25.5Z"
    )
    path.setAttribute("fill", this.colorValue)
    svg.appendChild(path)
    wrapper.appendChild(svg)
    this.element.appendChild(wrapper)

    const ttl = Math.max(this.durationMsValue, 700)
    const removeId = setTimeout(() => wrapper.remove(), ttl + 300)
    this.timeouts.push(removeId)
  }

  getReducedMotion() {
    if (typeof window === "undefined" || !window.matchMedia) return false
    const query = window.matchMedia("(prefers-reduced-motion: reduce)")
    return !!query.matches
  }

  random(min, max) {
    return Math.floor(Math.random() * (max - min)) + min
  }
}
