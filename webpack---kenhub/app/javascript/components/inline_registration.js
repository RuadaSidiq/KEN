/* global I18n */

import React, {useState, useEffect} from "react"
import PropTypes from "prop-types"
import FaIcon from "./fa_icon"
import ConfirmationCode from "./confirmation_code"
import GoogleIcon from "images/registration/google_brand_icon.svg"
import signals from "../signals"
import {mobileVariantPropType} from "./mobile_registration_wall"

function InlineRegistration({
  leftColumnContent, source, className, mobileVariant, onClose
}) {
  const [registrationComplete, setRegistrationComplete] = useState(false)
  const [email, setEmail] = useState("")
  const [csrfToken, setCsrfToken] = useState("")

  useEffect(() => {
    signals.emit("kenhub.inline_registration_seen", {element: source})
    function handleSuccess(event) {
      setEmail(event.detail?.email || "")
      setRegistrationComplete(true)
    }

    const token = document.querySelector("meta[name='csrf-token']")?.content
    setCsrfToken(token)
    document.addEventListener("registration:success", handleSuccess)
    return () => {
      document.removeEventListener("registration:success", handleSuccess)
    }
  }, [])

  if (registrationComplete) {
    return (
      <ConfirmationCode
        email={email}
        onFailure={() => setRegistrationComplete(false)}
      />
    )
  }

  return (
    <div className={`inline-registration ${className || ""}`}>
      {onClose && (
        <button
          type="button"
          className="inline-registration__close"
          aria-label={I18n.t("js.inline_registration.close")}
          onClick={onClose}
        >
          <FaIcon name={"fa-times"} />
        </button>
      )}
      <div className="inline-registration__container">
        {leftColumnContent && (
          <div className="inline-registration__left">
            {leftColumnContent}
          </div>
        )}
        <div className="inline-registration__right">
          <RegistrationForm
            csrfToken={csrfToken}
            mobileVariant={mobileVariant}
          />
        </div>
      </div>
    </div>
  )
}

function RegistrationForm({csrfToken, mobileVariant}) {
  const leadMagnet =
    document.getElementById("bounce_modal")?.dataset?.leadMagnet
  const labelClassName = mobileVariant ? "sr-only" : undefined
  function placeholder(text) {
    return mobileVariant ? text : undefined
  }

  return (
    <div
      className="inline-registration__form-container"
      data-controller="registration recaptcha"
      data-registration-inline-value="true"
      data-registration-recaptcha-outlet={
        ".inline-registration__form-container"
      }
      data-registration-ladda-outlet={
        "[data-registration-target='submitButton']"
      }
      data-action={[
        "recaptcha:success->registration#recaptchaSucceeded",
        "recaptcha:failure->registration#recaptchaFailed"
      ].join(" ")}
    >
      <div className="social-authentication">
        <form
          action={window.gon.googleRegistrationPath}
          data-turbo="false"
          method="post"
        >
          <input
            type="hidden"
            name="authenticity_token"
            value={csrfToken}
          />
          <input type="hidden" name="locale" value={window.gon.locale} />
          {leadMagnet && (
            <input
              type="hidden"
              name="lead_magnet"
              value={leadMagnet}
            />
          )}
          <button
            type="submit"
            id="registration_with_google"
            data-controller="ladda"
            data-style="zoom-out"
            className="gsi-material-button ladda-button"
          >
            <div className="gsi-material-button-state"></div>
            <div className="gsi-material-button-content-wrapper">
              <div className="gsi-material-button-icon">
                <img src={GoogleIcon} alt="" />
              </div>
              <span className="gsi-material-button-contents ladda-label">
                {I18n.t("js.registration_modal.register_with_google")}
              </span>
              <span style={{display: "none"}}>
                {I18n.t("js.registration_modal.register_with_google")}
              </span>
            </div>
          </button>
        </form>
      </div>
      <div className="or-divider">
        <span>{I18n.t("js.registration_modal.or")}</span>
      </div>
      <div
        className="alert alert-error message_placeholder hide"
        data-registration-target="errorContainer"
      ></div>
      <form
        className="simple_form new_user"
        id="new_user"
        action={window.gon.passwordRegistrationPath}
        acceptCharset="UTF-8"
        method="post"
        data-registration-target="form"
        data-action="registration#submitForm:prevent"
      >
        <div
          className="cf-turnstile"
          data-sitekey={window.gon.cfTurnstileSiteKey}
          data-recaptcha-target="container"
        ></div>
        <div className="control-group">
          <label htmlFor="user_email" className={labelClassName}>
            {I18n.t("js.registration_modal.email")}
          </label>
          <div className="controls">
            <input
              placeholder={
                placeholder(I18n.t("js.registration_modal.email"))
              }
              type="email"
              name="user[email]"
              id="user_email"
              autoComplete="email"
              required
            />
          </div>
        </div>
        <div className="control-group">
          <label htmlFor="user_password" className={labelClassName}>
            {I18n.t("js.registration_modal.password")}
          </label>
          <div className="controls">
            <input
              placeholder={
                placeholder(I18n.t("js.inline_registration.password"))
              }
              type="password"
              name="user[password]"
              id="user_password"
              autoComplete="new-password"
              required
            />
          </div>
        </div>
        {leadMagnet && (
          <input
            type="hidden"
            name="user[lead_magnet]"
            value={leadMagnet}
          />
        )}
        <button
          name="submit"
          type="submit"
          id="user_submit"
          className="btn--block-no-styles ladda-button"
          data-controller="ladda"
          data-registration-target="submitButton"
          data-style="zoom-out"
          disabled
        >
          <span className="btn btn-primary btn-block text-left">
            <span className="attached">
              <FaIcon name={"fa-envelope-o"} />
            </span>
            <span className="ladda-label">
              {mobileVariant?.submitLabel ||
                I18n.t("js.registration_modal.label")}
              {mobileVariant && <FaIcon name={"fa-play"} />}
            </span>
          </span>
          <span className="ladda-spinner"></span>
        </button>
      </form>
      {mobileVariant && <LoginCta />}
      <Tos />
      {!mobileVariant && (
        <>
          <div className="divider"></div>
          <LoginCta />
        </>
      )}
    </div>
  )
}

function LoginCta() {
  return (
    <p className="tiny login-cta">
      {I18n.t("js.registration_modal.account_exists")}
      {" "}
      <a href={window.gon.loginPath}>
        {I18n.t("js.registration_modal.login_now")}
      </a>
    </p>
  )
}

function Tos() {
  const tosLink = [
    `<a href="${window.gon.termsPath}"`,
    " target=\"_blank\" rel=\"noopener noreferrer\">",
    I18n.t("js.registration_modal.tos.title"),
    "</a>"
  ].join("")
  const privacyLink = [
    `<a href="${window.gon.privacyPath}"`,
    " target=\"_blank\" rel=\"noopener noreferrer\">",
    I18n.t("js.registration_modal.tos.privacy"),
    "</a>"
  ].join("")

  const html = I18n.t(
    "js.registration_modal.tos.msg_html",
    {tos: tosLink, privacy: privacyLink}
  )
  return (
    <p className="accept-tos" dangerouslySetInnerHTML={{__html: html}}></p>
  )
}

RegistrationForm.propTypes = {
  csrfToken: PropTypes.string,
  mobileVariant: mobileVariantPropType
}

InlineRegistration.propTypes = {
  leftColumnContent: PropTypes.node,
  className: PropTypes.string,
  source: PropTypes.string,
  mobileVariant: mobileVariantPropType,
  onClose: PropTypes.func
}

export default InlineRegistration
export {RegistrationForm, Tos}
