import {Controller} from "@hotwired/stimulus"
import userSettings from "../user_settings"

export const DISMISSALS_KEY = "dismissals"

// Generic controller for elements that can be permanently dismissed per
// browser. All dismissals share one storage key ("dismissals"); each consumer
// provides a unique slug (e.g. "announcement_12") so dismissal lists can't
// collide across features.
//
// The element is server-rendered with the `hidden` attribute (no FOUC) and
// this controller removes it unless the slug was dismissed already or `hidden`
// is forced (e.g. the announcement banner yields to a running sale banner).
//
// When `offsetVariable` is provided (e.g. "--announcement-offset"), the
// element's visible height is published on <html> so sticky/fixed layout
// elements can stack below it.
export default class DismissableController extends Controller {
  static values = {
    slug: String,
    hidden: {type: Boolean, default: false},
    offsetVariable: String
  }

  connect() {
    this.applyState()
    if (this.hasOffsetVariableValue) {
      this.resizeObserver = new ResizeObserver(() => this.publishOffset())
      this.resizeObserver.observe(this.element)
    }
  }

  disconnect() {
    this.resizeObserver?.disconnect()
    if (this.hasOffsetVariableValue) {
      document.documentElement.style.removeProperty(this.offsetVariableValue)
    }
  }

  dismiss() {
    const dismissals = this.loadDismissals()
    this.saveDismissals([...dismissals, this.slugValue])
    this.applyState()
  }

  // set by sale_banner_controller.js when a sale banner arrives after load
  hiddenValueChanged() {
    this.applyState()
  }

  dismissed() {
    return this.loadDismissals().includes(this.slugValue)
  }

  computeHidden() {
    return this.hiddenValue || this.dismissed()
  }

  applyState() {
    this.element.hidden = this.computeHidden()
    this.publishOffset?.()
  }

  publishOffset() {
    if (!this.hasOffsetVariableValue) return

    const height = this.element.hidden ? 0 : this.element.offsetHeight
    document.documentElement.style.setProperty(
      this.offsetVariableValue, `${height}px`
    )
  }

  loadDismissals() {
    return userSettings.get(DISMISSALS_KEY) || []
  }

  saveDismissals(dismissals) {
    userSettings.set(DISMISSALS_KEY, dismissals)
  }
}
