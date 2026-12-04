/* global I18n */

import intervals from "intervals"
import React, {useState, useEffect} from "react"

function BigTickingClock({pricingPath, endTime}) {
  const {remainingTime} = useFormattedTime(endTime)

  return (
    <div className="trial-clock">
      <div
        className="trial-clock__headline"
        dangerouslySetInnerHTML={{
          __html: I18n.t("js.ticking_trial.one_hour_trial_html", {
            url: pricingPath
          })
        }}
      />
      <SimpleBigTickingClock endTime={endTime} />
      {remainingTime <= 0 &&
        <a className="btn btn-primary btn-big" href={pricingPath}>
          {I18n.t("js.ticking_trial.go_premium")}
        </a>}
      <div className="trial-meta-text">
        {I18n.t("js.ticking_trial.enjoy_temp_free_premium")}
        <br />
        {I18n.t("js.ticking_trial.free_forever")}
      </div>
    </div>
  )
}

function SimpleBigTickingClock({endTime}) {
  const {minString, secString} = useFormattedTime(endTime)

  return (
    <div className="trial-clock">
      <div className="trial-clock__counter">
        <div className="counter counter__digit">
          {minString.slice(-2, -1)}
        </div>
        <div className="counter counter__digit">{minString.slice(-1)}</div>
        <span className="counter__delimiter">:</span>
        <div className="counter counter__digit">
          {secString.slice(-2, -1)}
        </div>
        <div className="counter counter__digit">{secString.slice(-1)}</div>
      </div>
    </div>
  )
}

function SimpleTickingClock({endTime}) {
  const {minString, secString} = useFormattedTime(endTime)

  return (
    <>
      <span className="counter__digit">
        {minString.slice(-2, -1)}
      </span>
      <span className="counter__digit">{minString.slice(-1) + ":"}</span>
      <span className="counter__digit">
        {secString.slice(-2, -1)}
      </span>
      <span className="counter__digit">{secString.slice(-1)}</span>
    </>
  )
}

function SmallTickingClock({pricingPath, endTime}) {
  return (
    <a className="trial-clock__counter" href={pricingPath}>
      <SimpleTickingClock endTime={endTime} />
      {" "}
      <span>{I18n.t("js.ticking_trial.remaining")}</span>
    </a>
  )
}

// Dedicated split function for coupon countdown banners. Distinct from the
// shared splitTime to avoid any risk to the trial clock path.
// showDays=true: days = floor(t/86400), hours = floor(t/3600)%24 (LOCKED fix).
// showDays=false: hours is uncapped so a 30h countdown reads "30".
function splitCountdown(time, {showDays = false} = {}) {
  if (!time || time < 0) return {days: 0, hours: 0, minutes: 0, seconds: 0}
  const totalSeconds = Math.floor(time / 1000)
  const seconds = totalSeconds % 60
  const minutes = Math.floor(totalSeconds / 60) % 60
  const days = showDays ? Math.floor(totalSeconds / 86400) : 0
  const hours = showDays ?
    Math.floor(totalSeconds / 3600) % 24 :
    Math.floor(totalSeconds / 3600)
  return {days, hours, minutes, seconds}
}

// Fires onExpired exactly once when remaining hits <= 0. One-shot guard
// prevents repeated calls across re-renders.
function useExpiryCallback(remaining, onExpired) {
  const fired = React.useRef(false)
  React.useEffect(() => {
    if (!fired.current && remaining <= 0 && onExpired) {
      fired.current = true
      onExpired()
    }
  }, [remaining, onExpired])
}

// All new props are optional — defaults reproduce today's 3-group render,
// keeping backward-compat for pricing_controller.js trial clock usage.
function StructuredTickingClock({endTime, showDays = false, onExpired}) {
  const remaining = useCountdownEffect(endTime)
  const {days, hours, minutes, seconds} = splitCountdown(remaining, {showDays})

  useExpiryCallback(remaining, onExpired)

  const groups = []
  if (showDays && days > 0) groups.push(["days", days])
  groups.push(["hours", hours], ["mins", minutes], ["secs", seconds])

  return (
    <>
      {groups.map(([labelKey, value], i) => (
        <React.Fragment key={labelKey}>
          {i > 0 && (
            <span className="pricing-offer__countdown-separator">:</span>
          )}
          <div className="pricing-offer__countdown-group">
            <span className="pricing-offer__countdown-number">
              {String(value).padStart(2, "0")}
            </span>
            <span className="pricing-offer__countdown-label">
              {I18n.t(`js.countdown.${labelKey}`)}
            </span>
          </div>
        </React.Fragment>
      ))}
    </>
  )
}

function LongTickingClock({endTime}) {
  const remainingTime = useCountdownEffect(endTime)
  const [hours, minutes, seconds] = splitTime(remainingTime)

  return (
    <div className="time">
      <span className="number">{hours}</span>
      <span className="marker">h</span>
      <span className="number">{minutes}</span>
      <span className="marker">m</span>
      <span className="number">{seconds}</span>
      <span className="marker">s</span>
    </div>
  )
}

function useFormattedTime(endTime) {
  const remainingTime = useCountdownEffect(endTime)
  const [hours, minutes, seconds] = splitTime(remainingTime)

  const secString = `0${seconds}`
  const minString = `0${minutes + (60 * hours)}`

  return {minString, secString, remainingTime}
}

function splitTime(time) {
  if (!time || time < 0) return [0, 0, 0]

  const seconds = Math.floor(time / 1000) % 60
  const minutes = Math.floor(time / 1000 / 60) % 60
  const hours = Math.floor(time / 1000 / 60 / 60) % 60
  return [hours, minutes, seconds]
}

// based on https://alligator.io/react/countdown-timer-react-hooks/
//
// there's a more robust implementation from Dan Abramov from the React team
// at https://overreacted.io/making-setinterval-declarative-with-react-hooks/
// but it felt like a bit of an overkill ... no need to change intervals :)
//
// endTime is an absolute timestamp (ms since epoch) when the countdown
// reaches zero. All clocks sharing the same endTime stay synchronized.
function useCountdownEffect(endTime) {
  function remaining() {
    return Math.max(0, endTime - Date.now())
  }
  const [remainingTime, setRemainingTime] = useState(remaining)

  useEffect(() => {
    if (remainingTime <= 0) return undefined

    const interval = intervals.set(
      () => setRemainingTime(remaining()),
      1000
    )
    return () => clearInterval(interval)
  }, [remainingTime]) // eslint-disable-line react-hooks/exhaustive-deps

  return remainingTime
}

export {
  SimpleTickingClock,
  SimpleBigTickingClock,
  SmallTickingClock,
  BigTickingClock,
  LongTickingClock,
  StructuredTickingClock,
  splitCountdown
}
