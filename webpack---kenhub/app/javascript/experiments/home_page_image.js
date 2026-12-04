import {onHomepage} from "./helpers"

export default function homePageImage() {
  if (!onHomepage()) return
  if (!window.gb?.isOn("home_page_image")) return

  document.body.classList.add("ab-home-page-image")
}
