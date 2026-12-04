import $ from "cash-dom"
import timeouts from "./timeouts"

// https://github.com/fabiospampinato/cash/issues/361
export function isVisible(elem) {
  return !!(elem &&
    (elem.offsetWidth || elem.offsetHeight || elem.getClientRects().length))
}

export function fadeOut(elem, duration = 400, remove = true) {
  const $elem = $(elem)
  $elem.css("transition", `opacity ${duration}ms`).css("opacity", 0)
  if (remove) setTimeout(() => $elem.remove(), duration)
}

export function fadeIn(elem, duration = 400) {
  const $elem = $(elem)
  $elem.css("transition", `opacity ${duration}ms`).css("opacity", 1)
}

export function slideIn(el, border, duration = 400) {
  const $el = $(el)
  const value = ["top", "bottom"].includes(border) ?
    $el.outerHeight() :
    $el.outerWidth()
  $el
    .css(border, -value)
    .css("opacity", 1)
  // have to user this timeout here to make it work in knockout
  setTimeout(() => {
    $el
      .css("transition", `${border} ${duration}ms`)
      .css(border, 0)
  }, 10)
  return new Promise(resolve => timeouts.set(resolve, duration))
}

export function slideOut(el, border, duration = 400) {
  const $el = $(el)
  const value = ["top", "bottom"].includes(border) ?
    $el.outerHeight() :
    $el.outerWidth()
  $el
    .css("transition", `${border} ${duration}ms`)
    .css(border, `-${value}px`)
  const promise = new Promise(resolve => timeouts.set(resolve, duration))
  return promise.then(() => $el.css("opacity", 0))
}

export function getOrAppend(id) {
  let container = document.getElementById(id)
  if (container) return container
  container = document.createElement("div")
  container.setAttribute("id", id)
  document.body.appendChild(container)
  return container
}

export function updateIcon(svg, name) {
  svg.firstElementChild.setAttribute("href", `${window.gon.iconsPath}#${name}`)
}

export function wrap(elem, className) {
  const wrapper = document.createElement("div")
  wrapper.className = className
  wrapper.innerHTML = elem.innerHTML
  elem.innerHTML = ""
  elem.appendChild(wrapper)
  return wrapper
}

export function unwrap(wrapper) {
  const parent = wrapper.parentElement
  parent.innerHTML = wrapper.innerHTML
}
