import {onArticlePage, isPotentialCustomer} from "./helpers"

export default function trustCopyOnArticlesV2() {
  if (!onArticlePage() || !isPotentialCustomer()) return
  if (!document.querySelector(".ready-to-learn-banner")) return
  if (!window.gb?.isOn("trust_copy_on_articles_v2")) return

  document.body.classList.add("ab-trust-copy-on-articles-v2")
  placeCollage()
}

function placeCollage() {
  const collage =
    document.querySelector(".ab-trust-copy-on-articles-v2-collage")
  if (!collage) return

  const anchor = collageAnchor()
  if (anchor) {
    anchor.before(collage)
  } else {
    collage.remove()
  }
}

// the ToC always sits before the first h2. Articles without one get the
// collage where it would be: before the section wrapping the first h2
function collageAnchor() {
  const toc = document.querySelector("article .article-table-of-contents")
  if (toc) return toc

  const heading = document.querySelector("article h2")
  return heading?.closest("section") || heading
}
