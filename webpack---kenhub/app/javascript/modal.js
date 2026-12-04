import $ from "cash-dom"

function modal(element) {
  const $element = $(element)
  if (!$element.length) return null
  if (document.body.classList.contains("modal-open")) return null

  const animate = $element.hasClass("fade") ? "fade" : ""

  function escapeKeyCallback(e) {
    e.which === 27 && hide()
  }

  function hide() {
    const $backdrop = $(".modal-backdrop")
    if (!$backdrop.length) return false

    document.removeEventListener("close_modal", hide)
    document.removeEventListener("turbo:before-cache", hide)
    $(window).off("keyup.dismiss.modal", escapeKeyCallback)
    $element.trigger("hide").removeClass("in")
    setTimeout(() => {
      $element.unwrap()
      $element.hide()
    }, animate ? 400 : 0)
    return false
  }

  document.addEventListener("close_modal", hide)
  document.addEventListener("turbo:before-cache", hide)

  $element
    .wrap(`<div class="modal-backdrop in ${animate}" />`)
  const $backdrop = $element.parent()

  if ($element.data("backdropClose") !== false) {
    $backdrop.on("click", e => {
      if (e.target.classList.contains("modal-backdrop")) {
        hide()
      }
    })
    $(window).on("keyup.dismiss.modal", escapeKeyCallback)
  }

  $element
    .trigger("show")
    .show()
    .addClass("in")
    .find("[data-dismiss='modal']").on("click.dismiss.modal", hide)

  $element[0].focus()

  return hide
}

export default modal
