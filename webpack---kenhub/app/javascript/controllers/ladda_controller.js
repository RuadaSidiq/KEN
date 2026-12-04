
import {Controller} from "@hotwired/stimulus"
import * as Ladda from "ladda"

class LaddaController extends Controller {
  connect() {
    Ladda.bind(this.element)
    this.handlePageShow = (event) => {
      if (event.persisted) Ladda.create(this.element).stop()
    }
    window.addEventListener("pageshow", this.handlePageShow)
  }

  disconnect() {
    this.stop()
    window.removeEventListener("pageshow", this.handlePageShow)
  }

  stop() {
    Ladda.create(this.element).stop()
  }
}

export default LaddaController
