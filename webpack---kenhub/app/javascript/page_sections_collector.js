import $ from "cash-dom"
import signals from "./signals"
import {isVisible} from "./dom_utils"
import {
  announcementOffset,
  middlebarHeight,
  readyToLearnBannerHeight
} from "./layout_offsets"

let pageSectionsCollector
let pageSections = []
const observers = []

// It collects the sections of the page and sets its active state depending if
// it is in the viewport or not. You can register a callback to get notified
// about any change of them
export default pageSectionsCollector = {
  init: () => {
    pageSectionsCollector.create()
    listenToFilterManager()
    listenToScrollEvent()
  },
  create: () => {
    collectPageSections()
    return pageSectionsCollector.update()
  },

  update: () => {
    const activeSection = findCurrentActiveSection(pageSections)
    return observers.map((observer) => observer(pageSections, activeSection))
  },

  register: (observer) => {
    observers.push(observer)
    // sent data immediately once when it already exists
    if (pageSections) observer(pageSections)
    return () => {
      const index = observers.indexOf(observer)
      if (index > -1) observers.splice(index, 1)
    }
  }
}

// create a list of page sections with sub sections
// based on the section elements inside the document
function collectPageSections() {
  pageSections = []
  // only use sections that are visible/not filtered
  $("section").each(function() {
    if (!isVisible(this)) return
    const $section = $(this)
    const sectionId = $section.attr("id")
    if (!sectionId) return
    const $heading = $section.find("h2, h3").first()
    const $clonedHeading = $heading.clone()
    $clonedHeading.find(".contact-flag").remove()
    const title = $section.data("title") || $clonedHeading.html()?.trim()
    // sections without a heading count as top level heading as well
    if ($heading.is("h2") || !$heading.length) {
      pageSections.push({id: sectionId, title, children: []})
      return
    }

    // h3 can be a child of the last h2 section if one exists,
    // otherwise it becomes a top-level section
    const lastPageSection = pageSections[pageSections.length - 1]
    if (lastPageSection) {
      lastPageSection.children.push({id: sectionId, title})
    } else {
      pageSections.push({id: sectionId, title, children: []})
    }
  })
}

// set current section active
// if the viewport is intersecting with its related section
function findCurrentActiveSection(sections) {
  if (!sections?.length) return null

  const scrollPos = _getScrollPosition()
  let activeSection
  for (let index = 0; index < sections.length; index++) {
    const section = sections[index]
    section.isActive = false
    if (isViewportInSection(section, sections[index + 1], scrollPos)) {
      section.isActive = true
      activeSection = findCurrentActiveSection(
        section.children,
        scrollPos
      )
      activeSection = activeSection || section
    }
  }
  return activeSection
}

// Sometimes sections aren't directly connected and are separated with a margin.
// We add an offset in case the viewport is directly located on that gap between
// two sections.
function isViewportInSection(section, nextSection, scrollPos) {
  if (nextSection && isViewportIn($(`#${nextSection.id}`), scrollPos)) {
    return false
  }
  return isViewportIn($(`#${section.id}`), scrollPos, 50)
}

function isViewportIn($el, scrollPos, heightOffset = 0) {
  if (!$el.length) return false
  const topDistance = $el.offset().top
  const height = $el.height() + heightOffset
  return topDistance <= scrollPos && topDistance + height > scrollPos
}

function _getScrollPosition() {
  // add middlebar height because it is sticky at the top of the screen
  const pos =
    window.scrollY +
    announcementOffset() +
    middlebarHeight() +
    readyToLearnBannerHeight()
  // adding 1px because there can be a rounding difference between
  // the current scroll position and the target offset
  return pos + 1
}

// updates sidebar when content was filtered
function listenToFilterManager() {
  signals.on("kenhub.filter_manager_filtered", pageSectionsCollector.create)
}

function listenToScrollEvent() {
  $(document).on("scroll", pageSectionsCollector.update)
}
