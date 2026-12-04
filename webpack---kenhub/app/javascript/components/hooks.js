/* global I18n */

import preloadImage from "../preload_image"
import {daltonizeImage} from "../daltonize_images"
import React, {useState, useEffect} from "react"
import $ from "cash-dom"

// shows a warning when leaving the page
export function useLeaveSiteAlert(initialLeaveSiteAlert) {
  const [leaveSiteAlert, setLeaveSiteAlert] =
    useState(initialLeaveSiteAlert)
  useEffect(() => {
    window.onbeforeunload = (e) => {
      if (!leaveSiteAlert) return

      e = e || window.event
      // Chrome requires returnValue to be set
      e.returnValue = ""
    }
    function showConfirmation() {
      if (!leaveSiteAlert) return

      // eslint-disable-next-line no-alert
      confirm(I18n.t("js.leave_site_alert"))
    }
    $(document).on("turbo:before-visit", showConfirmation)
    return () => {
      $(document).off("turbo:before-visit", showConfirmation)
      window.onbeforeunload = undefined
    }
  }, [leaveSiteAlert])
  return setLeaveSiteAlert
}

// used to make the search results infinite scrollable
export function useInfiniteScroll(isLastPage, showMore) {
  const [lastElement, setLastElement] = useState(null)
  function onLastElementIntersection(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting && !isLastPage) showMore()
    })
  }
  useEffect(() => {
    if (!lastElement) return undefined

    const observer = new IntersectionObserver(onLastElementIntersection)
    observer.observe(lastElement)
    return () => observer.disconnect()
  }, [lastElement, showMore])
  return setLastElement
}

// listends to any click which was done outside the popover
// and calls the on_close callback, except when the click was done on target
// reference_element: dom element which should be ignored by the click listener
// including its children
export function useOutsideClickListener(
  referenceElement,
  callback,
  options
) {
  return useEffect(() => {
    if (!callback) return undefined
    if (!referenceElement) return undefined

    function clickCallback(e) {
      onClickCallback(e, referenceElement, callback, options)
    }
    // we can't use document.addEventListener here because this listener
    // wouldn't be cleaned up when going to another page with turbo
    $(document).on("mousedown", clickCallback)
    return () => $(document).off("mousedown", clickCallback)
  })
}

function onClickCallback(e, referenceElement, callback, options) {
  if (!referenceElement) return
  if (checkException(e, options)) return
  if (referenceElement.contains(e.target)) return

  callback()
}

// check if the exception element was clicked or any element inside of it
function checkException(e, options) {
  if (!options.except) return false

  return isElementOrParent(e.target, options.except)
}

// inspired by
// https://developer.mozilla.org/en-US/docs/Web/API/Element/closest#Polyfill
function isElementOrParent(currentEl, parentEl) {
  while (currentEl?.nodeType === 1) {
    if (currentEl === parentEl) return true
    currentEl = currentEl.parentElement || currentEl.parentNode
  }
  return false
}

export function usePreloadImage(imageUrl) {
  const [currentImageUrl, setCurrentImageUrl] = useState(null)
  React.useEffect(() => {
    let isMounted = true
    preloadImage(imageUrl).then((newUrl) => {
      if (isMounted) setCurrentImageUrl(newUrl)
    })
    return () => {
      isMounted = false
    }
  }, [imageUrl])
  return currentImageUrl
}

const cache = {}

// based on https://github.com/mbrevda/react-image/blob/
// d127cfe469e41c1f8658e57d2638db4c452a90d3/src/useImage.tsx
// the component which uses this hook needs to be wrapped by
// <Suspense fallback={} ></Suspense> to provide a loading component
export function useDaltonizeImage(imageUrl) {
  if (window.gon.colorBlindness === "normal") return imageUrl

  if (!cache[imageUrl]) {
    cache[imageUrl] = {
      promise: daltonizeImage(imageUrl),
      state: "pending",
      error: null
    }
  }
  cache[imageUrl].promise
    .then((src) => {
      cache[imageUrl] = {...cache[imageUrl], state: "resolved", src}
    })
    .catch((error) => {
      cache[imageUrl] = {...cache[imageUrl], state: "rejected", error}
    })

  if (cache[imageUrl].state === "resolved") {
    return cache[imageUrl].src
  }

  if (cache[imageUrl].state === "rejected") {
    throw cache[imageUrl].error
  }
  // cache[imageUrl].state === 'pending')
  throw cache[imageUrl].promise
}

export function useOnHoverEvent(target, onEnter, onLeave) {
  useEffect(() => {
    if (!target) return

    for (const event of ["mouseenter", "focus"]) {
      target.addEventListener(event, onEnter)
    }

    for (const event of ["mouseleave", "blur"]) {
      target.addEventListener(event, onLeave)
    }
  }, [target, onEnter, onLeave])
}
