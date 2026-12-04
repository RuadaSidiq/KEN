import shopifyBuyButton from "../shopify_buy_button"
import {Controller} from "@hotwired/stimulus"
import loadScript from "../load_script"

const url =
  "https://sdks.shopifycdn.com/buy-button/latest/buy-button-storefront.min.js"

class ShopifyBuyButtonController extends Controller {
  static values = {
    variant: String
  }

  connect() {
    this.initialized = false
    this.promise = loadScript(url).then(this.init.bind(this))
  }

  init() {
    if (this.initialized) return

    this.initialized = true
    shopifyBuyButton(this.element, this.variantValue)
  }
}

export default ShopifyBuyButtonController
