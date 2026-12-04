import {onRegistrationPage} from "./helpers"

export default function subtitleVariants() {
  if (!onRegistrationPage()) return
  if (!window.gb?.isOn("subtitle_variants")) return

  document.querySelectorAll(".headline h2").forEach(el => el.remove())
  document.querySelectorAll("body.registrations .l-hero").forEach(el => {
    el.style.padding = "40px 0"
  })
  document.querySelectorAll(".headline, h1").forEach(el => {
    el.style.margin = "0"
  })
}
