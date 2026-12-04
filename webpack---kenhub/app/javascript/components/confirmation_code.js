/* global I18n */

import React, {useState, useEffect} from "react"
import PropTypes from "prop-types"
import {PinInput} from "react-input-pin-code"
import ajax from "../ajax"
import EnvelopeIcon from "images/registration/envelope.webp"

function ConfirmationCode({email, onFailure}) {
  const [error, setError] = useState(null)
  const [disabled, setDisabled] = useState(false)
  const [showResend, setShowResend] = useState(false)
  const [values, setValues] = useState(["", "", "", ""])

  useEffect(() => {
    const timeout = setTimeout(() => setShowResend(true), 60000)
    return () => clearTimeout(timeout)
  }, [])

  function handleComplete(code) {
    if (disabled) return

    setDisabled(true)
    setError(null)

    ajax.post(window.gon.validateCodePath, {code: code.join("")})
      .then((response) => {
        window.location.href = response.redirectUrl
      })
      .catch((err) => {
        setDisabled(false)
        setValues(["", "", "", ""])
        const msg = err?.errors?.[0]
        if (msg) {
          setError(msg)
        } else {
          onFailure()
        }
      })
  }

  function handleResend(e) {
    e.preventDefault()

    ajax.post(window.gon.resendCodePath)
      .then((response) => {
        document.dispatchEvent(
          new CustomEvent("toast", {detail: response.notice})
        )
      })
      .catch(() => {
        document.dispatchEvent(
          new CustomEvent("toast", {detail: {
            title: I18n.t("js.confirmation_code.resend_error"),
            type: "error"
          }})
        )
      })
  }

  const resendButtonClass = showResend ?
    "btn btn-text-link" :
    "btn btn-text-link invisible"

  return (
    <div className="confirm_code">
      <div className="well well-dark">
        <img
          src={EnvelopeIcon}
          width="80"
          height="80"
          alt=""
        />
        <h1>{I18n.t("js.confirmation_code.title")}</h1>
        <p className="small">
          {I18n.t("js.confirmation_code.enter_the_code")}
          {" "}
          <strong>{email}</strong>
        </p>

        <div id="pin_input_form_container">
          <form className="pincode">
            <PinInput
              values={values}
              autoFocus={true}
              showState={false}
              disabled={disabled}
              inputClassName="pincode__input"
              focusBorderColor="#0099FF"
              placeholder=""
              onComplete={handleComplete}
              onChange={(value, index, values) => setValues(values)}
            />
          </form>
        </div>

        {error && <div className="error-message">{error}</div>}

        <button
          type="button"
          className={resendButtonClass}
          onClick={handleResend}
        >
          {I18n.t("js.confirmation_code.resend_code")}
        </button>
      </div>
    </div>
  )
}

ConfirmationCode.propTypes = {
  email: PropTypes.string.isRequired,
  onFailure: PropTypes.func
}

export default ConfirmationCode
