import {onHomepage, loggedInUser} from "./helpers"

export default function homeSocialProof() {
  if (!onHomepage()) return
  if (loggedInUser()) return
  if (!window.gb?.isOn("home_social_proof")) return

  document.body.classList.add("ab-home-social-proof")
}
