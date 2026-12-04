/* global I18n  */

import helpscoutLoader from "./helpscout_loader"
import objectChunker from "./object_chunker"
import _ from "lodash"

export default async(params = {}, gon = window.gon) => {
  const Beacon = await helpscoutLoader()
  Beacon("config", {
    color: "#0099FF",
    labels: I18n.t("js.helpscout.site.labels"),
    display: {
      style: "manual",
      position: "right"
    }
  })
  Beacon("navigate", getBeaconSlide(params))
  Beacon("session-data", getPayload(gon, params))
  Beacon("prefill", {subject: getSubject(params)})
  return Beacon
}

function getBeaconSlide(params) {
  if (params?.ask) return "/ask/message/"
  // feedback flags should let you enter feedback immediately
  if (params?.contentFeedback) return "/ask/message/"

  return "/answers/"
}

function getSubject(params) {
  if (!params.name) return I18n.t("js.helpscout.feedback")
  return I18n.t("js.helpscout.feedback_from", {name: params.name})
}

function getPayload(gon, params = {}) {
  let payload = _.defaults(params, getGonPayload(gon), getErrorPayload())
  payload = objectChunker(payload, 10000)
  payload = validateNumberOfPayloadAttributes(payload)
  return payload
}

// Support agents need the visitor, the page and the feature flags; paths,
// API keys and page data like the custom quiz container tree only add bulk.
const GON_ATTRIBUTES = [
  "currentUrl",
  "railsEnv",
  "release",
  "locale",
  "currentUser",
  "deviceId",
  "currentTermLanguage",
  "altTermLanguage",
  "currency",
  "geoipCountry",
  "colorBlindness",
  "registeredWithProvider",
  "tafReferredByCode",
  "tracking",
  "trainingSessionSlug",
  "completedTours"
]

function getGonPayload(gon) {
  const flags = _.pickBy(gon, value => typeof value === "boolean")
  return {gon: JSON.stringify({..._.pick(gon, GON_ATTRIBUTES), ...flags})}
}

function getErrorPayload() {
  const payload = _.omit(
    window.Rollbar.options.payload || {},
    // payload object can only be one level deep
    // and we don't need person, client
    // quiz_skeleton is only the initial skeleton, we get the current
    // quiz structure from the context (training session)
    ["person", "client", "quiz_skeleton"]
  )
  if (payload.context) {
    const context = JSON.parse(payload.context)
    payload.quizDigest = context.quizDigest
    payload.sessionSlug = context.session?.slug
    payload.startTime = context.startTime
    payload.duration = context.duration
    payload.currentIndex = context.currentIndex
    payload.exercises = JSON.stringify(context.exercises)
    if (context.currentExercise) {
      payload.currentExerciseUuid = context.currentExercise[0].uuid
      payload.currentExercise = JSON.stringify(context.currentExercise)
    }
    payload.stats = JSON.stringify(context.stats)
    delete payload.context
  }
  return payload
}

// Helpscout doesn't allow more than 20 attributes next to name and email,
// it looks like the signature and the message itself are counted as well
const MAX_ATTRIBUTES = 20
// chunked attributes which are dropped first, least useful first
const DROPPABLE_ATTRIBUTES = ["exercises", "currentExercise", "stats"]

function validateNumberOfPayloadAttributes(payload) {
  for (const name of DROPPABLE_ATTRIBUTES) {
    if (Object.keys(payload).length <= MAX_ATTRIBUTES) return payload
    for (const key of Object.keys(payload)) {
      if (key === name || key.startsWith(`${name}_`)) delete payload[key]
    }
  }

  const keys = Object.keys(payload)
  if (keys.length <= MAX_ATTRIBUTES) return payload
  const error = new Error("Too many attributes for helpscout beacon!")
  window.Rollbar.error(error, {payload: JSON.stringify(payload)})
  for (const key of keys.slice(MAX_ATTRIBUTES)) delete payload[key]
  return payload
}
