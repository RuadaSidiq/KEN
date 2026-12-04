import {onHomepage, notLoggedIn} from "./helpers"

export default function leadMagnetOnHomepageHero() {
  if (!onHomepage()) return
  if (!notLoggedIn()) return
  if (!window.gb?.isOn("lead_magnet_on_homepage_hero")) return

  document.body.classList.add("home--lead-magnet-hero")
  sendRegistrationCtasToLeadMagnet()
}

// The homepage's own registration CTAs (the bottom callouts) should land on the
// lead magnet registration variant too, like the hero CTA does - the site
// topbar and mobile menu links deliberately stay on the plain registration
// page. Mark a CTA with data-lead-magnet-cta to opt it in. The homepage is
// CDN-cached, so the slug can't be rendered per bucket server-side - we add it
// here, which also keeps it to variant traffic. The slug is read off the hero
// CTA so RegistrationsController stays its only source.
function sendRegistrationCtasToLeadMagnet() {
  const heroCta = document.querySelector(".hero-lead-magnet__cta")
  if (!heroCta) return

  const slug = new URL(heroCta.href).searchParams.get("lead_magnet")
  if (!slug) return

  document.querySelectorAll("a[data-lead-magnet-cta]").forEach((link) => {
    const url = new URL(link.href)
    if (url.searchParams.has("lead_magnet")) return

    url.searchParams.set("lead_magnet", slug)
    link.href = url.toString()
  })
}
