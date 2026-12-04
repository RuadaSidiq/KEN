import {Controller} from "@hotwired/stimulus"

export default class extends Controller {
  static values = {
    count: {type: Number, default: 10},
    loop: {type: Boolean, default: true}
  }

  connect() {
    if (this.prefersReducedMotion()) return

    this.element.classList.add("confetti-root")

    this.layer = document.createElement("div")
    this.layer.className = "confetti-layer"
    this.element.appendChild(this.layer)

    this.palette = [
      "#FFC026",
      "#FFD166",
      "#F2C94C",
      "#FFE08A"
    ]

    this.minDuration = 2
    this.maxDuration = 4
    this.minDelay = 0
    this.maxDelay = 1.8
    this.minSpin = 180
    this.maxSpin = 720

    this.timeouts = []

    this.seedGradually(1500)

    if (this.loopValue) {
      this.refreshTimer = setInterval(() => this.refreshSome(), 3000)
    }
  }

  disconnect() {
    if (this.refreshTimer) clearInterval(this.refreshTimer)
    this.timeouts?.forEach(id => clearTimeout(id))
    this.timeouts = []
    if (this.layer) this.layer.remove()
  }

  seedGradually(windowMs = 1500) {
    for (let i = 0; i < this.countValue; i++) {
      const delay = this.randInt(0, windowMs)
      const id = setTimeout(() => this.createPiece(), delay)
      this.timeouts.push(id)
    }
  }

  createPiece() {
    const piece = document.createElement("div")
    piece.className = "confetti-piece"

    const x = this.randFloat(0, 100).toFixed(2) + "%"
    const duration =
      this.randFloat(this.minDuration, this.maxDuration)
        .toFixed(2) + "s"
    const delay = this.randFloat(this.minDelay, this.maxDelay).toFixed(2) + "s"
    const startRot = this.randInt(0, 180) + "deg"
    const endRot = this.randInt(this.minSpin, this.maxSpin) + "deg"
    const color = this.palette[this.randInt(0, this.palette.length)]

    piece.style.setProperty("--confetti-x-pos", x)
    piece.style.setProperty("--confetti-duration", duration)
    piece.style.setProperty("--confetti-delay", delay)
    piece.style.setProperty("--confetti-start-rotation", startRot)
    piece.style.setProperty("--confetti-end-rotation", endRot)
    piece.style.setProperty("--confetti-color", color)

    if (this.loopValue) {
      piece.style.setProperty("--confetti-iterations", "infinite")
    } else {
      piece.addEventListener(
        "animationend",
        () => piece.remove(),
        {once: true}
      )
    }

    this.layer.appendChild(piece)
  }

  refreshSome() {
    const pieces = Array.from(this.layer.querySelectorAll(".confetti-piece"))
    if (!pieces.length) return
    const toReplace = Math.max(1, Math.round(this.countValue * 0.15))
    for (let i = 0; i < toReplace; i++) {
      const idx = this.randInt(0, pieces.length)
      const old = pieces[idx]
      if (!old) continue
      old.remove()
      this.createPiece()
    }
  }

  prefersReducedMotion() {
    if (typeof window === "undefined" || !window.matchMedia) return false
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches
  }

  randInt(min, max) {
    return Math.floor(Math.random() * (max - min)) + min
  }

  randFloat(min, max) {
    return Math.random() * (max - min) + min
  }
}
