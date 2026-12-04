import {Controller} from "@hotwired/stimulus"
import signals from "signals"
import Headroom from "headroom.js"

class HeadroomController extends Controller {
  static values = {
    offset: {type: Number, default: 0},
    trackHeight: {type: Boolean, default: false}
  }

  connect() {
    const options = {
      classes: {
        initial: "headroom",
        pinned: "headroom-pinned",
        unpinned: "headroom-unpinned",
        top: "headroom-top",
        notTop: "headroom-not-top"
      },
      offset: this.offsetValue
    }

    if (this.trackHeightValue) {
      this.resizeObserver = new ResizeObserver(
        () => this.updateHeightProperty()
      )
      this.resizeObserver.observe(this.element)
      this.updateHeightProperty()

      const root = document.documentElement
      options.onPin = () => root.style.setProperty(
        "--topbar-offset",
        `${this.element.offsetHeight}px`
      )
      options.onTop = options.onPin
      options.onUnpin = () => root.style.setProperty(
        "--topbar-offset", "0px"
      )
    }

    this.headroom = new Headroom(this.element, options)
    this.initHeadroom()
    // the topbar would be visible if a page menu entry was clicked where the
    // associated section is further up, which we want to prevent
    signals.on("kenhub.viewport_changed", () =>
      setTimeout(() => this.unpin(), 10)
    )
    // the same applies when someone filters the content
    signals.on("kenhub.filter_manager_filtered", () =>
      setTimeout(() => this.unpin(), 10)
    )
  }

  disconnect() {
    clearTimeout(this.initTimer)
    this.resizeObserver?.disconnect()

    // internally destroy can raise an error if scrollTracker doesn't exist
    if (this.headroom?.scrollTracker) {
      this.headroom.destroy()
    }
  }

  // Mirrors Headroom#init(), but with a timer we can cancel in disconnect()
  // and with our own scroll tracker (see trackWindowScroll).
  initHeadroom() {
    if (!Headroom.cutsTheMustard || this.headroom.initialised) return

    this.headroom.addClass("initial")
    this.headroom.initialised = true
    // like headroom.js, wait for the browser to restore the scroll position
    this.initTimer = setTimeout(() => {
      this.headroom.scrollTracker = trackWindowScroll(this.headroom)
    }, 100)
  }

  updateHeightProperty() {
    const height = this.element.offsetHeight
    const root = document.documentElement
    root.style.setProperty("--topbar-height", `${height}px`)
    const isPinned = !this.element.classList.contains(
      "headroom-unpinned"
    )
    if (isPinned) {
      root.style.setProperty("--topbar-offset", `${height}px`)
    }
  }

  unpin() {
    if (this.element.classList.contains("headroom-top")) return

    // goes through headroom so onUnpin also resets --topbar-offset, otherwise
    // the middlebar keeps a gap where the topbar used to be
    this.headroom.unpin()
  }
}

// Replacement for headroom.js' internal trackScroll(): that one captures
// document.body once, 100ms after init(), and every scroll afterwards throws
// if it was null at that moment. This reads the DOM on each update instead.
// https://app.rollbar.com/a/system/fix/item/Kenhub/20310/
function trackWindowScroll(headroom) {
  let lastScrollY = window.pageYOffset
  let rafId = null
  const details = {}

  function scrollHeight() {
    const html = document.documentElement
    const body = document.body
    return Math.max(
      html.scrollHeight,
      html.offsetHeight,
      html.clientHeight,
      body?.scrollHeight ?? 0,
      body?.offsetHeight ?? 0,
      body?.clientHeight ?? 0
    )
  }

  function update() {
    rafId = null
    // injected scripts (e.g. Safari extensions) can leave the page without a
    // root element: https://app.rollbar.com/a/system/fix/item/Kenhub/21754
    if (!document.documentElement) return

    const scrollY = Math.round(window.pageYOffset)
    const height = window.innerHeight
    const docHeight = scrollHeight()

    details.scrollY = scrollY
    details.lastScrollY = lastScrollY
    details.direction = scrollY > lastScrollY ? "down" : "up"
    details.distance = Math.abs(scrollY - lastScrollY)
    details.isOutOfBounds = scrollY < 0 || scrollY + height > docHeight
    details.top = scrollY <= headroom.offset[details.direction]
    details.bottom = scrollY + height >= docHeight
    details.toleranceExceeded =
      details.distance > headroom.tolerance[details.direction]

    headroom.update(details)
    lastScrollY = scrollY
  }

  function onScroll() {
    if (rafId === null) rafId = requestAnimationFrame(update)
  }

  window.addEventListener("scroll", onScroll, {passive: true})
  // sets the top/notTop state right away, like headroom.js did, so it is
  // correct before the first scroll
  update()

  return {
    destroy: () => {
      if (rafId !== null) cancelAnimationFrame(rafId)
      window.removeEventListener("scroll", onScroll)
    }
  }
}

export default HeadroomController
