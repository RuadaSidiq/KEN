// overwrites the browser behaviour to move to an anchor when specified in
// the url as a hash tag
// https://codepen.io/bstrilziw/pen/AIoqs
import $ from "cash-dom"
import signals from "signals"
import {
  announcementOffset,
  middlebarHeight,
  readyToLearnBannerHeight
} from "./layout_offsets"

// this prevents chrome to move the viewport automatically to the top when we
// actually want to manually move it somewhere else
if ("scrollRestoration" in window.history) {
  try {
    window.history.scrollRestoration = "manual"
  } catch {
    // ignore if it isn't setable
  }
}

const viewportHelper = {
  goTo: (selector, options = {}) => {
    const $target = $(selector)
    // I would like to be notified about missing targets
    if (!$target.length) {
      const error =  new Error("viewportHelper: Could not scroll to element")
      // eslint-disable-next-line no-console
      console.error(error)
      window.Rollbar.error(error, {
        selector: typeof selector === "string" ? selector : undefined
      })
      return
    }

    scrollTo($target[0], options)
    // corrects the viewport in case the document has changed while scrolling
    setTimeout(() => scrollTo($target[0], options), 500)
    signals.emit("kenhub.viewport_changed")
  },

  // returns the percentage of the vertical visibility in the viewport
  verticalPercentageInViewport: (el) => {
    if (el instanceof $) el = el[0]
    const rect = el.getBoundingClientRect()
    const occludedTop = announcementOffset() + middlebarHeight()
    const viewportHeight = $(window).height()
    // Intersection of the element with the visible band. Handles elements
    // clipped at the top, at the bottom, or at both ends simultaneously.
    const visibleTop = Math.max(rect.top, occludedTop)
    const visibleBottom = Math.min(rect.bottom, viewportHeight)
    const visibleHeight = Math.max(0, visibleBottom - visibleTop)
    if (visibleHeight === 0) return 0
    if (visibleHeight >= rect.height) return 100

    return (visibleHeight / rect.height) * 100
  },

  moveViewportToEmbeddedStudySession: () => {
    const identifier =
      new URL(window.location).searchParams.get("summary")
    if (!identifier?.match(/^quiz-\d+$/)) return
    // the box is only rendered for signed in users, so a missing one is
    // expected and not worth reporting
    if (!document.getElementById(identifier)) return

    viewportHelper.goTo(`#${identifier}`)
  },

  moveViewportToEmbeddedExamQuiz: () => {
    const identifier =
      new URL(window.location).searchParams.get("summary")
    if (identifier !== "exam_quiz") return
    if (!document.getElementById(identifier)) return

    viewportHelper.goTo(`#${identifier}`)
  }
}

function scrollTo(target, options) {
  const offset =
    target.getBoundingClientRect().top +
      window.pageYOffset -
      announcementOffset() -
      middlebarHeight() -
      readyToLearnBannerHeight() -
      (options.margin || 0)
  window.scrollTo({...options, top: offset})
}

export default viewportHelper
