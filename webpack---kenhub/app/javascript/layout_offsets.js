// Heights of layout chrome that sticks to the top of the viewport. Consumers
// use these to translate between scroll position and content position so that
// anchors and active-section tracking account for whatever is occluding the
// top of the page.

// Height occluded by the announcement banner when it's actually sticky
// (mobile only). On desktop the banner sits in normal document flow, so
// scrolling past it doesn't require an offset adjustment.
export function announcementOffset() {
  const banner = document.querySelector(".announcement-banner")
  if (!banner || banner.hidden) return 0
  if (getComputedStyle(banner).position !== "sticky") return 0
  return banner.offsetHeight
}

export function middlebarHeight() {
  return document.querySelector(".middlebar")?.offsetHeight || 0
}

export function readyToLearnBannerHeight() {
  return document.querySelector(".ready-to-learn-banner")?.offsetHeight || 0
}
