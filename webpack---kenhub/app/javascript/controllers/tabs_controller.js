import {Controller} from "@hotwired/stimulus"

class TabsController extends Controller {
  static targets = ["tab", "content", "topicboxes"]

  connect() {
    this.activateTabFromUrl()
  }

  activateTabFromUrl() {
    const params = new URLSearchParams(window.location.search)
    const sectionSlug = params.get("section")
    if (!sectionSlug) return

    const index =
      this.tabTargets.findIndex(tab => tab.dataset.sectionSlug === sectionSlug)
    if (index !== -1) this.activateTab(index)
  }

  animateTopicboxes(index) {
    if (!this.hasTopicboxesTarget) return

    this.topicboxesTarget.style.transform = `translateX(-${index * 100}%)`
  }

  openTab(event) {
    const index = event.params.index
    this.activateTab(index)
  }

  activateTab(index) {
    for (const toggle of this.tabTargets) {
      toggle.classList.remove("active")
    }
    this.tabTargets[index].classList.add("active")
    for (const content of this.contentTargets) {
      content.classList.remove("active")
    }
    this.contentTargets[index].classList.add("active")
    this.animateTopicboxes(index)
  }
}

export default TabsController
