import {Controller} from "@hotwired/stimulus"

// the current card, a peeking neighbour on either side and one beyond each
const MIN_SLIDES = 5
// how far (in px) a swipe has to travel before it moves the carousel
const SWIPE_THRESHOLD = 40

function mod(number, divisor) {
  return ((number % divisor) + divisor) % divisor
}

class MoreFromKenhubController extends Controller {
  static targets = ["slide", "counter", "viewport"]

  connect() {
    // Turbo snapshots the page before disconnect() runs, so a restored page
    // still carries the clones of the previous visit
    this.viewportTarget
      .querySelectorAll(".mfk__slide:not([data-more_from_kenhub-target])")
      .forEach(clone => clone.remove())

    this.cardCount = this.slideTargets.length
    this.slides = [...this.slideTargets]
    if (this.cardCount === 0) return

    while (this.slides.length < MIN_SLIDES) this.cloneCards()

    this.positions = new WeakMap()
    this.current = Math.floor(Math.random() * this.cardCount)
    this.render({animate: false})
    this.element.classList.add("mfk--ready")
  }

  disconnect() {
    this.slides.slice(this.cardCount).forEach(clone => clone.remove())
    this.element.classList.remove("mfk--ready")
  }

  next() {
    this.go(1)
  }

  previous() {
    this.go(-1)
  }

  select(event) {
    const position = this.positions.get(event.currentTarget)
    if (position) this.go(position)
  }

  // mice keep using the arrows and clicking the peeking slides
  dragStart(event) {
    this.swiped = false
    if (event.pointerType === "mouse" || !event.isPrimary) return

    this.dragStartX = event.clientX
    this.dragOffset = 0
  }

  drag(event) {
    if (this.dragStartX === undefined || !event.isPrimary) return

    this.dragOffset = event.clientX - this.dragStartX
    this.viewportTarget.classList.add("mfk__viewport--dragging")
    const {style} = this.viewportTarget
    style.setProperty("--drag-offset", `${this.dragOffset}px`)
  }

  dragEnd(event) {
    if (this.dragStartX === undefined || !event.isPrimary) return

    const offset = this.dragOffset
    this.dragCancel()
    if (Math.abs(offset) < SWIPE_THRESHOLD) return

    this.swiped = true
    this.go(offset < 0 ? 1 : -1)
  }

  // listens in the capture phase, so a click the browser sends after a swipe
  // neither reaches select() on the slide nor follows a link inside it.
  // Keyboard and assistive-technology clicks (detail 0) are never the swipe's.
  preventSwipeClick(event) {
    if (!this.swiped || event.detail === 0) return

    this.swiped = false
    event.preventDefault()
    event.stopPropagation()
  }

  // also fired when the browser takes the gesture over for vertical scrolling;
  // without a new position the slides animate back into place
  dragCancel() {
    this.dragStartX = undefined
    this.viewportTarget.classList.remove("mfk__viewport--dragging")
    this.viewportTarget.style.removeProperty("--drag-offset")
  }

  go(offset) {
    this.current = mod(this.current + offset, this.slides.length)
    this.render({animate: true})
  }

  cloneCards() {
    this.slideTargets.forEach(slide => {
      const clone = slide.cloneNode(true)
      clone.removeAttribute("data-more_from_kenhub-target")
      slide.parentElement.appendChild(clone)
      this.slides.push(clone)
    })
  }

  render({animate}) {
    const count = this.slides.length
    const half = Math.floor(count / 2)

    this.slides.forEach((slide, index) => {
      const position = mod(index - this.current + half, count) - half
      const previous = this.positions.get(slide)
      const wraps = Math.abs(position - previous) > 1

      slide.classList.toggle("mfk__slide--instant", !animate || wraps)
      slide.classList.toggle("mfk__slide--peek", position !== 0)
      slide.style.setProperty("--slide-position", position)
      slide.setAttribute("aria-hidden", position !== 0)
      // the card rather than the slide is inert, so a peeking slide still
      // takes the click that brings it into view
      slide.firstElementChild.inert = position !== 0
      this.positions.set(slide, position)
    })

    const card = mod(this.current, this.cardCount) + 1
    this.counterTarget.textContent = `${card} / ${this.cardCount}`
  }
}

export default MoreFromKenhubController
