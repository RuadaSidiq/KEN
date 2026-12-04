/* global I18n */

import React from "react"
import _ from "lodash"
import {createRoot} from "react-dom/client"
import {Controller} from "@hotwired/stimulus"
import {SmallTickingClock} from "../components/ticking_clock"
import {freeHourEndTime, freeHourTimeLeft, canShowFreeHourClock}
  from "../user_free_hour_time"
import destroyFullscreenLayer from "../destroy_fullscreen_layer"
import viewportHelper from "../viewport_helper"
import lazyLoader from "../lazy_loader"
import signals from "../signals"
import timeouts from "../timeouts"
import intervals from "../intervals"
import urlHelper from "../url_helper"
import modal from "../modal"
import $ from "cash-dom"
import userSettings from "../user_settings"

class ApplicationController extends Controller {
  static targets = [
    "freeHourClockSmall", "changelog", "trustItem",
    "studyUnitRegistrationModal", "backToContentToast"
  ]

  initialize() {
    this.currentTrustIndex = 0
    this.trustSliderInterval = null
    this.showBackToContentToast()
  }

  connect() {
    // we need this when changing the locale with a turbo link
    window.I18n.locale = window.gon.locale
    modal(".modal[data-show]")
    this.initFreeHourClocks()
    this.scheduleFreeHourEnd()
    this.moveViewportToElement()
    // waits for the promises of the lazy loads happening on page load
    lazyLoader.init().then(() => this.moveViewportToElement())
    this.saveLoginDataToLocalStorage()
    this.initTrustSlider()
  }

  showBackToContentToast() {
    setTimeout(() => {
      if (this.hasBackToContentToastTarget) {
        this.backToContentToastTarget.classList.add("active")
      }
    }, 2000)
  }

  saveLoginDataToLocalStorage() {
    if (!window.gon.currentUser) return

    const isEmailSame =
      userSettings.get("email") === window.gon.currentUser.email
    const isLoginMethodSame = _.isEqual(
      userSettings.get("login_methods"),
      window.gon.currentUser.authenticationMethods
    )
    if (isEmailSame && isLoginMethodSame) return

    userSettings.register({
      email: window.gon.currentUser.email,
      // eslint-disable-next-line camelcase
      login_methods: window.gon.currentUser.authenticationMethods
    })
  }

  disconnect() {
    signals.removeAll()
    intervals.removeAll()
    timeouts.removeAll()
    $(document).off()
    $(window).off()
    destroyFullscreenLayer()
    // removes gon script in head because turbo
    // always adds a new script tag when gon changes
    $("script[data-gon-cleanup]").remove()
    // clean up open modals
    $(".react-modal-portal").remove()
    // https://github.com/MiniProfiler/rack-mini-profiler
    // #using-in-spa-applications
    window.MiniProfiler?.pageTransition()
    window.ActionCable?.subscriptions?.removeAll()
    clearInterval(this.trustSliderInterval)
  }

  onSetupCompleteModalHide() {
    setTimeout(() => {
      // using timeout here to wait until modal closing animation is over
      this.dispatch("setup_complete_modal_hidden")
    }, 1000)
  }

  moveViewportToElement() {
    const $element = urlHelper.getHashAsElement()
    if (!$element?.length) return
    // needs to be called in a timeout, so it gets called after the browser
    // moves the viewport automatically (happens on Firefox)
    timeouts.set(() => viewportHelper.goTo($element), 10)
  }

  initFreeHourClocks() {
    if (!canShowFreeHourClock()) return
    // not running where we have a big clock already
    if (this.hasFreeHourClockBigTarget) return
    if (!this.hasFreeHourClockSmallTarget) return

    for (const changelog of this.changelogTargets) {
      changelog.style.display = "none"
    }
    for (const freeHourClock of this.freeHourClockSmallTargets) {
      createRoot(freeHourClock).render(
        <SmallTickingClock
          pricingPath={window.gon.pricingPath}
          endTime={freeHourEndTime()}
        />
      )
    }
  }

  // The next request ends the expired free hour on the server and the
  // dashboard shows the paywall again
  scheduleFreeHourEnd() {
    if (!window.gon.freeHourEndRedirect) return
    if (!canShowFreeHourClock()) return

    timeouts.set(
      () => window.location.assign(window.gon.dashboardPath),
      freeHourTimeLeft() + 1000
    )
  }

  disableButton(event) {
    const button = event.currentTarget.querySelector("button")
    button.style.cursor = "progress"
    button.disabled = true
    const id = event.target.dataset.loadingContent
    if (id) document.getElementById(id).classList.add("loading")
  }

  loadingButton(event) {
    const button = event.currentTarget.querySelector("button")
    button.disabled = true
    button.querySelector("svg > use")?.remove()
    button.classList.add("spinner")
  }

  disableLink(event) {
    const link = event.currentTarget
    link.style.cursor = "progress"
    const id = link.dataset.loadingContent
    if (id) document.getElementById(id).classList.add("loading")
  }

  downloadStudyGuide(event) {
    const link = event.currentTarget
    if (link.getAttribute("href") === window.gon.dashboardPath) return true

    // the timeout needs to be over 500 because tracking
    // defers the link execution as well
    setTimeout(() => {
      link.setAttribute("href", window.gon.dashboardPath)
      link.innerHTML = I18n.t("js.study_guide_ebook.go_to_dashboard")
      link.removeAttribute("target")
    }, 700)
    return true
  }

  openStartTrialModal() {
    modal("#start_trial_modal")
  }

  // used by the lead magnet banner on article pages, which lives outside the
  // bounce modal's element
  openRegistrationBounceModal() {
    const element = document.getElementById("bounce_modal")
    if (!element) return

    this.application
      .getControllerForElementAndIdentifier(element, "bounce_modal")
      ?.showRegistrationBounceModal()
  }

  adjustNavigationPopover(event) {
    const popover = event.currentTarget.querySelector(".popover")
    if (!popover) return

    // 10 pixel difference because we want to show the submenu indended
    popover.style.left = `${event.currentTarget.offsetWidth - 10}px`
    const rect = popover.getBoundingClientRect()
    // if popover isn't completely visible in window
    if (rect.x + rect.width > window.innerWidth) {
      // show it on the left side
      popover.style.left = `${-rect.width + 10}px`
    }
  }

  initTrustSlider() {
    const items = this.trustItemTargets
    if (!items.length) return

    items.forEach(el => el.classList.remove("is-visible"))
    items[this.currentTrustIndex].classList.add("is-visible")
    this.trustSliderInterval = setInterval(() => {
      items[this.currentTrustIndex].classList.remove("is-visible")
      this.currentTrustIndex = (this.currentTrustIndex + 1) % items.length
      items[this.currentTrustIndex].classList.add("is-visible")
    }, 5000)
  }
}

export default ApplicationController
