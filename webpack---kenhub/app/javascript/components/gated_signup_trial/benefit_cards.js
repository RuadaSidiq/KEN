/* global I18n */

import React, {useLayoutEffect, useRef, useState} from "react"
import PropTypes from "prop-types"
import FaIcon from "../fa_icon"
import videoImage from "images/gated_signup_trial/benefit_video.webp"
import quizImage from "images/gated_signup_trial/benefit_quiz.webp"
import atlasImage from "images/gated_signup_trial/benefit_atlas.webp"

// The video, quiz and atlas cards of the gated signup paywall, also shown
// in the free hour modal
function BenefitCards({checked = false}) {
  const cardsRef = useRef(null)
  const cardsHeight = useTallestCardHeight(cardsRef)
  const style = cardsHeight ?
    {"--cards-height": `${cardsHeight + CARD_BOTTOM_OFFSET}px`} :
    undefined

  return (
    <div
      className="gated-signup-trial-benefits__cards"
      ref={cardsRef}
      style={style}
    >
      <BenefitCard
        type="videos"
        checked={checked}
        title={I18n.t("js.gated_signup_trial.benefits.videos_title")}
        text={I18n.t("js.gated_signup_trial.benefits.videos_text")}
      >
        <img
          className="gated-signup-trial-benefits__video-image"
          src={videoImage}
          alt=""
        />
        <div className="gated-signup-trial-benefits__video-play">
          <FaIcon name="fa-play" />
        </div>
        <div className="gated-signup-trial-benefits__video-timestamp">
          4:25
        </div>
        <div className="gated-signup-trial-benefits__video-progress">
          <div />
        </div>
      </BenefitCard>

      <BenefitCard
        type="quizzes"
        checked={checked}
        title={I18n.t("js.gated_signup_trial.benefits.quizzes_title")}
        text={I18n.t("js.gated_signup_trial.benefits.quizzes_text")}
      >
        <div className="gated-signup-trial-benefits__quiz-progress">
          <div className="gated-signup-trial-benefits__quiz-progress-bar">
            <div />
          </div>
          <span>8/12</span>
        </div>
        <img
          className="gated-signup-trial-benefits__quiz-image"
          src={quizImage}
          alt=""
        />
        <div className="gated-signup-trial-benefits__quiz-answers">
          <div className="gated-signup-trial-benefits__quiz-answer">
            <span className="gated-signup-trial-benefits__quiz-line-short" />
            <span />
          </div>
          <div
            className={
              "gated-signup-trial-benefits__quiz-answer" +
              " gated-signup-trial-benefits__quiz-answer--correct"
            }
          >
            <span />
            <FaIcon name="fa-check" />
          </div>
        </div>
      </BenefitCard>

      <BenefitCard
        type="atlas"
        checked={checked}
        title={I18n.t("js.gated_signup_trial.benefits.atlas_title")}
        text={I18n.t("js.gated_signup_trial.benefits.atlas_text")}
      >
        <img
          className="gated-signup-trial-benefits__atlas-image"
          src={atlasImage}
          alt=""
        />
        <div className="gated-signup-trial-benefits__atlas-search">
          <FaIcon name="fa-search" />
          {I18n.t("js.gated_signup_trial.benefits.atlas_search")}
        </div>
      </BenefitCard>
    </div>
  )
}

BenefitCards.propTypes = {
  checked: PropTypes.bool
}

// matches the cards' unscaled bottom offset in _gated_signup_trial.scss
const CARD_BOTTOM_OFFSET = 21

// Longer translations make the cards taller than the default box; measure
// them so the box grows instead of the cards covering the text above
function useTallestCardHeight(ref) {
  const [height, setHeight] = useState(null)

  useLayoutEffect(() => {
    const cards = [...ref.current.children]
    function measure() {
      const tallest = Math.max(...cards.map(card => card.offsetHeight))
      if (tallest > 0) setHeight(tallest)
    }

    measure()
    const observer = typeof ResizeObserver === "undefined" ?
      null :
      new ResizeObserver(measure)
    cards.forEach(card => observer?.observe(card))
    return () => observer?.disconnect()
  }, [ref])

  return height
}

function BenefitCard({type, title, text, checked, children}) {
  return (
    <div
      className={
        "gated-signup-trial-benefits__card" +
        ` gated-signup-trial-benefits__card--${type}`
      }
    >
      <div
        className="gated-signup-trial-benefits__card-preview"
        aria-hidden="true"
      >
        {children}
      </div>
      <div className="gated-signup-trial-benefits__card-body">
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
      {checked &&
        <span
          className="gated-signup-trial-benefits__card-check"
          aria-hidden="true"
        >
          <FaIcon name="fa-check" />
        </span>}
    </div>
  )
}

BenefitCard.propTypes = {
  type: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  text: PropTypes.string.isRequired,
  checked: PropTypes.bool.isRequired,
  children: PropTypes.node.isRequired
}

export default BenefitCards
