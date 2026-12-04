// Always make sure that we don't see a content flicker when creating a new
// a/b test. You can avoid this by adding the css class "async-hide" to the
// html tag. This will hide the page until the page load event is triggered.
// Be aware that this would also increase the LCP (Largest Contentful Paint)
// time for this page. If possible, only hide the part of the page which is
// actually tested.

import {isbot} from "isbot"
import storage from "../storage"
import pageLoad from "../page_load"
import supportedBrowsers from "../supported_browsers"
import {checkGoals} from "./goals"
import subtitleVariants from "./subtitle_variants"
import pricingFaqInAccordions from "./pricing_faq_in_accordions"
import initGrowthBook from "./init_growth_book"
import homePageImage from "./home_page_image"
import homeSocialProof from "./home_social_proof"
import leadMagnetOnHomepageHero from
  "./lead_magnet_on_homepage_hero"
import trustCopyOnArticlesV2 from "./trust_copy_on_articles_v2"

(() => {
  // not running experiment in test mode.
  if (window.gon.javascriptTestEnv) return

  // not running unless local storage is available
  if (!storage.enabled) return

  // only run the A/B test for supported browsers on production
  if (
    window.gon.railsEnv === "production" &&
    !supportedBrowsers.test(window.navigator.userAgent)
  ) {
    return
  }

  // don't run experiments for bots
  if (isbot(window.navigator.userAgent)) return

  if (window.gon.botDetected) return

  initGrowthBook()

  pageLoad.onReady(() => {
    subtitleVariants()
    homePageImage()
    homeSocialProof()
    leadMagnetOnHomepageHero()
    trustCopyOnArticlesV2()
    pricingFaqInAccordions()
    checkGoals()
  })
})()
