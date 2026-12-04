/* global I18n */

import React from "react"
import FaIcon from "./fa_icon"
import AnatomyBasicsEbook from "images/content/anatomy_basics_ebook.webp"

function BounceModalRegistrationWall() {
  return (
    <div className="reg-wall-modal">
      <h2 className="modal-title">
        <span>{I18n.t("js.bounce_modal_registration.title_1")}</span>
        <br />
        {I18n.t("js.bounce_modal_registration.title_2")}
      </h2>
      <div className="description">
        {I18n.t("js.bounce_modal_registration.description")}
      </div>
      <div data-lazy-load="true">
        <img src={AnatomyBasicsEbook} alt="" height="180" />
      </div>
      <ul>
        <li>
          <i className="circle circle--half-medium green">
            <FaIcon name={"fa-check"} />
          </i>
          <div>{I18n.t("js.bounce_modal_registration.benefit_1")}</div>
        </li>
        <li>
          <i className="circle circle--half-medium green">
            <FaIcon name={"fa-check"} />
          </i>
          <div>{I18n.t("js.bounce_modal_registration.benefit_2")}</div>
        </li>
        <li>
          <i className="circle circle--half-medium green">
            <FaIcon name={"fa-check"} />
          </i>
          <div>{I18n.t("js.bounce_modal_registration.benefit_3")}</div>
        </li>
      </ul>
      <div className="last-msg">
        {I18n.t("js.bounce_modal_registration.final_msg")}
      </div>
    </div>
  )
}

export default BounceModalRegistrationWall
