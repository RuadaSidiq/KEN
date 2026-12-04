import $ from "cash-dom"
import Player from "@vimeo/player"
import timeouts from "timeouts"

// based on https://github.com/rochestb/jQuery.YoutubeBackground
export default {
  init: (selector, options, onLoaded) => {
    const $el = $(selector)
    _createContainer($el)
    _createPlayer($el, options.vimeoId, onLoaded)
    $(window).on("resize.vimeoplayer", () => _resize($el))
  }
}

function _createContainer($el) {
  if ($el.find("#vimeoplayer_container").length) return
  $el.append("<div id='vimeoplayer_container' ></div>")
}

function _createPlayer($el, vimeoId, onLoaded) {
  const player = new Player("vimeoplayer_container", {
    id: vimeoId,
    dnt: true,
    background: true
  })
  player.on("loaded", () => {
    _resize($el)
    // the player shows for a short moment a black frame when starting to play
    // the timeout ensures there is a smooth transition between image and video
    timeouts.set(() => {
      $el.addClass("loaded")
      if (onLoaded) onLoaded()
    }, 1000)
  })
}

// Sizes the player so that the video covers the element whatever the element's
// own ratio is: the width decides it, unless that would leave the video short
// of the full height, in which case the height does. The overflow is centred
// away, which needs the iframe positioned by the stylesheet using this.
function _resize($el) {
  const ratio = 16 / 9
  const width = $el.width()
  const height = $el.height()
  let playerWidth = width
  let playerHeight = Math.ceil(width / ratio)
  if (playerHeight < height) {
    playerHeight = height
    playerWidth = Math.ceil(height * ratio)
  }
  $("#vimeoplayer_container iframe")
    .width(playerWidth)
    .height(playerHeight)
    .css({
      left: (width - playerWidth) / 2,
      top: (height - playerHeight) / 2
    })
}
