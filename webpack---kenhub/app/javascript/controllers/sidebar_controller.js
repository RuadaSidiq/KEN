import pageSectionsCollector from "page_sections_collector"
import {Controller} from "@hotwired/stimulus"
import viewportHelper from "viewport_helper"
import {createRoot} from "react-dom/client"
import {updateIcon} from "../dom_utils"
import PageMenu from "page_menu"
import signals from "signals"
import React from "react"

class SidebarController extends Controller {
  static targets = [
    "sidebar",
    "pageMenu",
    "sidebarToggle",
    "ebookPromotion",
    "mobileMiddlebarTitle"
  ]

  connect() {
    pageSectionsCollector.init()
    this.initMobileMiddlebarTitle()
    this.initPageMenu()
    signals.on("kenhub.filterbar_opened", () => {
      this.closeMobileSidebar()
    })
    // on mobile we want to close the side bar when a page menu entry was
    // clicked
    // because it covers most of the screen
    signals.on("kenhub.viewport_changed", () => {
      this.closeMobileSidebar()
    })
  }

  disconnect() {
    if (this.unregisterPageMenu) this.unregisterPageMenu()
    if (this.unregisterMobileMiddlebarTitle) {
      this.unregisterMobileMiddlebarTitle()
    }
  }

  initPageMenu() {
    if (!this.hasPageMenuTarget) return

    const root = createRoot(this.pageMenuTarget)
    this.unregisterPageMenu = pageSectionsCollector.register((pageSections) => {
      root.render(
        <PageMenu
          menuEntries={pageSections}
          onMenuEntryClicked={sectionId => viewportHelper.goTo(`#${sectionId}`)}
        />
      )
    })
  }

  initMobileMiddlebarTitle() {
    if (!this.hasMobileMiddlebarTitleTarget) return

    const initialMobileMiddlebarTitle =
      this.mobileMiddlebarTitleTarget.innerHTML
    this.unregisterMobileMiddlebarTitle =
      pageSectionsCollector.register((_, activeSection) => {
        if (!this.hasMobileMiddlebarTitleTarget) return

        if (activeSection) {
          this.mobileMiddlebarTitleTarget.innerHTML =
            activeSection.title
        } else {
          this.mobileMiddlebarTitleTarget.innerHTML =
            initialMobileMiddlebarTitle
        }
      })
  }

  showEbookPromotion() {
    this.ebookPromotionTarget.classList.add("ebook-promotion--visible")
  }

  toggleMobileSidebar(event) {
    if (this.sidebarTarget.classList.contains("extended")) {
      this.closeMobileSidebar(event)
    } else {
      this.openMobileSidebar(event)
    }
  }

  openMobileSidebar() {
    this.sidebarTarget.classList.add("extended")
    this.sidebarToggleTarget.classList.add("extended")
    const icon = this.sidebarToggleTarget.querySelector("i")
    icon.classList.remove("gray")
    const svg = icon.querySelector("svg")
    updateIcon(svg, "fa-chevron-up")
    signals.emit("kenhub.sidebar_opened")
  }

  closeMobileSidebar() {
    if (!this.hasSidebarTarget) return
    if (!this.hasSidebarToggleTarget) return

    this.sidebarTarget.classList.remove("extended")
    this.sidebarToggleTarget.classList.remove("extended")
    // pages without sidebar content render the toggle without an icon
    const icon = this.sidebarToggleTarget.querySelector("i")
    if (!icon) return

    icon.classList.add("gray")
    const svg = icon.querySelector("svg")
    updateIcon(svg, "fa-chevron-down")
  }
}

export default SidebarController
