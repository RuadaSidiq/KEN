import _ from "lodash"
import urlHelper from "./url_helper"
import platform from "platform"
import Cookies from "js-cookie"
import ajax from "./ajax"
import superProperties from "./super_properties"
import storage from "./storage"
import signals from "./signals"
import * as amplitude from "@amplitude/analytics-browser"
import pageLoad from "./page_load"
import timeouts from "./timeouts"
import {cioanalytics} from "./analytics_loader"
import {readCookie as readRawCookie} from "./helper"

let locale

const trackedEvents = {}

pageLoad.onReady(() => {
  // noqa=cyclomatic_complexity
  let landing
  initLinkTracking()

  function _initSuperProperties(superProperties, user) {
    // once something is set in super properties it stays there.
    // we need to clean-up unused / incorrectly set properties ...
    let toRemove = [
      "$created",
      "$email",
      "$initial_referrer",
      "$initial_referring_domain",
      "$name",
      "$search_engine",
      "$username",
      "__cmpns.368937",
      "__cmpns.719239",
      "__mpap",
      "__mps.ab_test_identifier",
      "ab_test_identifier",
      "articles_read_count",
      "atlas_quiz_count",
      "cancellation_followup",
      "change_term_language",
      "current_page_path",
      "demo_quiz_started_count",
      "email_ebook_after_registration",
      "first_seen_TRL-1862",
      "first_seen_TRL-1880",
      "first_seen_TRL-1921",
      "first_seen_TRL-1948",
      "first_seen_TRL-1948-4",
      "first_seen_TRL-1948-6",
      "first_seen_TRL-1993",
      "first_seen_TRL-2048",
      "first_seen_TRL-2068",
      "first_seen_TRL-2218",
      "first_seen_learning_pathway",
      "first_seen_learning_pathway_2",
      "free_quiz_started_count",
      "inactive_subscription_count",
      "integrated_quiz",
      "kenhub",
      "keyboard_in_word_salad_changed",
      "last_events",
      "last_subscription_end_at",
      "last_subscription_end_date",
      "learning_pathway",
      "max_tour_step",
      "mp_keyword",
      "mp_name_tag",
      "muscle_facts_quiz_started_count",
      "other_quiz_started_count",
      "plan",
      "premium_quiz_started_count",
      "question_bank_quiz_started_count",
      "quiz_started_count",
      "rc_token",
      "set_level_before_training",
      "subscription_started_at",
      "subscription_started_date",
      "temp_premium_recommendation",
      "trainer_design",
      "trial_ends_in",
      "trl-2123",
      "undefined_quiz_started_count",
      "user-agent",
      "video_played_count",
      "videos_played_count",
      "was_on_trial",
      "alreadyTrained",
      "articlesConsumedCount",
      "authenticationMethods",
      "confirmedAt",
      "createdAt",
      "developingCountry",
      "disposableEmail",
      "doNotDisturb",
      "heardFrom",
      "nonPayingDomain",
      "subscriptionStartedAt",
      "subscriptionStartedDate",
      "userAgent",
      "fieldOfStudy",
      "inactiveSubscriptionCount",
      "lastSubscriptionEndAt",
      "lastSubscriptionEndDate",
      "messageWaiting",
      "netRevenueUsd",
      "quizzesConsumedCount",
      "skipAtlasWatermark",
      "ssoLastLoggedInAt",
      "studyInstitute",
      "termLanguage",
      "trialStartedAt",
      "userId",
      "videosConsumedCount",
      "workInstitute",
      "workInstituteType"
    ]
    if (user) toRemove = _.union(toRemove, _.keys(user))
    toRemove.map((prop) => superProperties.remove(prop))
  }

  function _loadUserExperimentsToSuperProperties(user) {
    if (!user) return

    const superPropertiesExperiments =
      superProperties.get("experiments") || []
    const userExperiments = user?.experiments || []
    const experiments = _.union(superPropertiesExperiments, userExperiments)
    superProperties.register({experiments: experiments})
  }

  /* analytics */
  const {currentUser} = window.gon
  locale = window.gon.locale

  function initUser(user) {
    if (!user) return

    user = _.mapKeys(user, (_v, k) => _.snakeCase(k))
    _initSuperProperties(superProperties, user)
    _loadUserExperimentsToSuperProperties(user)
    _amplitudeIdentify(user)
    _customerioIdentify(user)
    _gtagIdentify(user)
    superProperties.register(user)
  }

  function _customerioIdentify(user) {
    const userProperties = _.merge({}, superProperties.getAll(), user)
    return cioanalytics.identify(userProperties.user_id, userProperties)
  }

  function _gtagIdentify(user) {
    window.gtag("set", "user_id", user.user_id)
  }

  function _amplitudeIdentify(user) {
    amplitude.setUserId(`${user.user_id}`)
    // merging with super properties
    // omitting personal identifying data like email, name
    const userProperties = _
      .chain({})
      .merge(superProperties.getAll(), user)
      .omit(["email", "name", "username"])
      .value()

    const identify = new amplitude.Identify()
    Object.entries(userProperties).forEach(([k, v]) => {
      if (v !== null) identify.set(k, v)
      else identify.unset(k)
    })
    return amplitude.identify(identify)
  }

  function _updateSuperProperty(prop, value, once = false) {
    const update = {}
    update[prop] = value
    if (!once) superProperties.register(update)
    if (once) superProperties.registerOnce(update)
  }

  function _incrementSuperProperty(prop) {
    let value = superProperties.get(prop)
    if (typeof value !== "number") value = 0
    value += 1
    return _updateSuperProperty(prop, value)
  }

  _updateSuperProperty("platform", platform?.description || undefined)
  _updateSuperProperty("userAgent", platform?.ua || undefined)
  // not in the _initSuperProperties sweep: that one skips anonymous visitors
  superProperties.remove("last_page_referrer")

  // is set when user has just registered
  // see ApplicationController.trackRegistration
  if (window.gon.registeredWithProvider) {
    // eslint-disable-next-line no-console
    console.log(`Registration Success ${window.gon.registeredWithProvider}`)

    // converting an anonymous user to a real one
    initUser(currentUser)
    track("registration success", {
      label: window.gon.registeredWithProvider,
      category: "registration",
      tafReferredByCode: window.gon.tafReferredByCode,
      estimatedConversionValue: window.gon.estimatedConversionValue
    })
  } else {
    initUser(currentUser)
  }

  // track first landing page type (e.g. atlas, videos)
  if (!currentUser) {
    landing = window.gon.tracking?.landing
    if (landing) _updateSuperProperty("landing_page_type", landing, true)
  }

  const eventListeners = {
    "kenhub.inline_registration_seen": properties => {
      _updateSuperProperty("registration_source", properties.element)
      const landing = window.gon.tracking?.landing
      if (landing) {
        _updateSuperProperty("registration_page_type", landing)
        properties.pageType = landing
      }
      track("registration clicked", properties)
    },
    "kenhub.profile_setup_completed": properties => {
      track("profile setup completed", properties)
    },
    "kenhub.flush_tracking_events": () => {
      amplitude.flush()
    },
    "kenhub.quiz_started": (properties) => {
      track("quiz started", properties)
    },
    "kenhub.quiz_finished": (properties) => {
      track("quiz finished", properties)
    },
    "kenhub.payment_failed": (properties) => {
      properties.coupon = window.gon.currentUser?.coupon
      properties.visitor = !window.gon.currentUser
      track("payment failed", properties)
    },
    "kenhub.quiz_start_clicked": (properties) => {
      track("quiz start clicked", properties)
    },
    "kenhub.payment_initiated": (properties) => {
      properties.coupon = window.gon.currentUser?.coupon
      properties.visitor = !window.gon.currentUser
      track("payment initiated", properties)
    },
    // the visitor premium checkout's email step
    "kenhub.checkout_email_refused": (properties) => {
      track("checkout email refused", properties)
    },
    "kenhub.quiz_summary_seen": (properties) => {
      track("quiz summary seen", properties)
    },
    // site search
    "kenhub.search_performed": (props) => {
      track("search page viewed", props)
    },
    // change term language
    "kenhub.terminology_changed": (props) => {
      _incrementSuperProperty("change_term_language")
      track("terminology changed", props)
    },
    // keyboard in word salad changed
    "kenhub.keyboard_in_word_salad_changed": (props) => {
      _incrementSuperProperty("keyboard_in_word_salad_changed")
      track("keyboard in word salad changed", props)
    },
    // video play
    "kenhub.video_played": (videoAttributes) => {
      if (!videoAttributes) return

      track("video played", videoAttributes)
    },
    // custom quz copy button clicked
    "kenhub.custom_quiz_copy_button_clicked": (props) => {
      track("custom quiz copy button clicked", props)
    },
    // custom quiz started
    "kenhub.custom_quiz_started": (props) => {
      _incrementSuperProperty("custom_quiz_started_count")
      const permittedParams = [
        "slug",
        "userId",
        "ownedBy",
        "performedBy",
        "selection",
        "quizIds",
        "topicIds",
        "length",
        "duration",
        "muscleFacts",
        "spellingExercises",
        "imageQuestions",
        "textBasedExercises",
        "excludedMuscleFacts",
        "excludedLearnableSlugs",
        "trainingSessionSlug",
        "containerSlugs",
        "contentTypes",
        "relationTypes",
        "version",
        "level",
        "locale"
      ]
      const attrs = _.pick(props, permittedParams)
      // amplitude can't have an object as a parameter, therefore we will just
      // use the added learnables and omit the lectures
      if (props.addedLearnablesAndLectures) {
        attrs.addedLearnables =
          Object.keys(props.addedLearnablesAndLectures)
      }
      track("custom quiz started", attrs)
    },
    "kenhub.changelog_clicked": (props) => {
      track("changelog clicked", props)
    },
    "kenhub.content_consumed": (props) => {
      track("content consumed", props)
    },
    "kenhub.taf_link_copied": () => {
      track("taf program shared")
    },
    "kenhub.cancellation_lifetime_offer_shown": (props) => {
      track("cancellation lifetime offer shown", props)
    }
  }

  // trigger listeners for old events that happened while tracking was loading
  for (const event of signals.history) {
    const listener = eventListeners[event.name]
    if (listener) listener(event.props)
  }
  signals.history = []

  // register listeners to new events
  for (const key in eventListeners) {
    signals.on(key, eventListeners[key])
  }

  registerLink("download button clicked", el => ({
    name: el.getAttribute("href")?.split("/").pop(),
    href: el.getAttribute("href")
  }))
  registerLink("external link clicked", el => ({
    href: el.getAttribute("href")
  }))
  registerLink("pricing page clicked")
  registerLink("registration clicked", (el) => {
    const registrationElement = _castDataValue(el.dataset.trackElement)
    landing = window.gon.tracking?.landing
    _updateSuperProperty("registration_source", registrationElement)
    if (landing) _updateSuperProperty("registration_page_type", landing)
    return {element: registrationElement, pageType: landing}
  })
  registerLink("ultimate study guide downloaded")

  // track page views. using gon.tracking.pageView
  window.gtag("event", "page_view")
  syncTracking()
  switch (window.gon.tracking?.pageView) {
    case "home page viewed":
      track("home page viewed")
      break
    case "landing page viewed":
      track("landing page viewed", window.gon.tracking.landingPage)
      break
    case "quiz summary seen":
      track("quiz summary seen", window.gon.tracking.quiz)
      break
    case "custom quiz summary seen":
      track("custom quiz summary seen", window.gon.tracking.customQuiz)
      break
    case "article read":
      track("article read", window.gon.tracking.article)
      break
    case "article index":
      track("article index")
      break
    case "quiz page viewed":
      track("quiz page viewed", window.gon.tracking.quiz)
      break
    case "atlas term viewed":
      track("atlas term viewed", window.gon.tracking.atlasTerm)
      _incrementSuperProperty("atlas_term_viewed_count")
      break
    case "video page viewed":
      track("video page viewed")
      break
    case "video index":
      track("video index")
      break
    case "study unit viewed":
      track("study unit viewed", window.gon.tracking.studyUnit)
      break
    case "listing page viewed":
      track("listing page viewed", window.gon.tracking.listingPage)
      break
    case "dashboard viewed":
      track("dashboard viewed")
      break
    case "pricing page visited":
      track("pricing page visited", {coupon: window.gon.currentUser?.coupon})
      break
    case "checkout page visited":
      track("checkout page visited", {
        period: window.gon.tracking.period,
        coupon: window.gon.currentUser?.coupon,
        visitor: !window.gon.currentUser
      })
      break
    case "course deal":
      track("course deal page visited")
      break
    case "custom quiz index":
      track("custom quiz index")
      break
    case "custom quiz page viewed":
      track("custom quiz page viewed", window.gon.tracking.customQuiz)
      break
    case "custom quiz creator viewed":
      track("custom quiz creator viewed", window.gon.tracking.customQuiz)
      break
    case "success stories page viewed":
      track(
        "success stories page viewed",
        {storyPageType: window.gon.tracking?.pageType}
      )
      break
    case "help page viewed":
      track("help page viewed")
      break
    case "registration page viewed":
      track(
        "registration page viewed",
        {
          registrationPageType: window.gon.tracking?.pageType,
          tafReferredByCode: window.gon.tracking?.tafReferredByCode
        }
      )
      break
    case "taf page viewed":
      track("taf page viewed", {joined: window.gon.tracking?.joined})
      break
    // the course area (CoursesController, CourseLoginsController)
    case "course modules viewed":
      track("course modules viewed", window.gon.tracking.course)
      break
    case "course lesson viewed":
      track("course lesson viewed", window.gon.tracking.courseLesson)
      break
    case "course login code viewed":
      track("course login code viewed", window.gon.tracking.course)
      break
  }

  // Stripe's cancel link returns the course buyer to the landing page
  // (CourseCheckoutsController's cancel_url, CoursesController#show)
  if (window.gon.tracking?.checkoutCanceled) {
    track("course checkout canceled", window.gon.tracking.landingPage)
  }

  // search count
  for (const form of document.querySelectorAll("form[action$='search']")) {
    form.addEventListener("submit", () => {
      _incrementSuperProperty("search_count")
    })
  }

  // utm tags
  function _updateUtmSuperProperty(prop, value) {
    _updateSuperProperty(`first_${prop}`, value, true)
    return _updateSuperProperty(`last_${prop}`, value, false)
  }

  // if utm_source is present in url query,
  // we update all other utm super properties
  const urlQuery = urlHelper.getQueryParams()
  if (urlQuery?.utm_source) {
    for (const utmProp of [
      "utm_campaign",
      "utm_source",
      "utm_medium",
      "utm_content"
    ]) {
      _updateUtmSuperProperty(utmProp, urlQuery[utmProp])
    }
  }

  if (currentUser) _updateSuperProperty("currency", window.gon.currency)

  // web sessions
  if (!Cookies.get("__khs")) {
    signals.emit("kenhub.new_web_session")
    _incrementSuperProperty("web sessions")
    // setting a session cookie
    // (will be cleared automatically when browser is closed)
    Cookies.set("__khs", "active")
  }
})

// Amplitude queues events and sends them once a second, so the events
// tracked right before the page is left for another origin (the course CTA
// leads to Stripe's hosted checkout, external links elsewhere) would be lost
// with the page. On pagehide the queue is sent via the beacon API, which
// outlives the page (the pattern Amplitude documents for this).
window.addEventListener("pagehide", () => {
  amplitude.setTransport("beacon")
  amplitude.flush()
})
// A page restored from the back/forward cache (e.g. after "back" from
// Stripe's checkout) keeps running with the beacon transport otherwise,
// which has no retries and a small payload limit - back to the default.
window.addEventListener("pageshow", (event) => {
  if (event.persisted) amplitude.setTransport("fetch")
})

const linkTracking = {}

function initLinkTracking() {
  // catches any click event
  document.addEventListener("click", (e) => {
    // search for ancestors with this data attribute including itself
    const el = e.target?.closest?.("[data-track]")
    if (!el) return
    // forms get tracked differently with register_form
    if (el.matches("form")) return

    const properties = linkTracking[el.dataset.track]
    tracking.trackLink(e, el, properties)
  })
}

function registerLink(identifier, properties) {
  linkTracking[identifier] = properties || {}
}

// Resolve a single gtag-managed value (client_id, session_id, …) racing
// against a short timeout. gtag may not be loaded yet on page-load —
// callers get null on timeout/missing-gtag rather than blocking forever.
function gtagGet(key, timeoutMs = 1500) {
  if (typeof window.gtag !== "function") return Promise.resolve(null)
  if (!window.gon?.ga4Account) return Promise.resolve(null)

  return new Promise(resolve => {
    let settled = false
    function finish(value) {
      if (settled) return

      settled = true
      resolve(value || null)
    }
    setTimeout(() => finish(null), timeoutMs)
    window.gtag("get", window.gon.ga4Account, key, finish)
  })
}

// Resolve the GA4 session_id for the current browser session so server-side
// events (subscription_started, purchase, refund) can be attributed to the
// same session as the user's checkout.
export function fetchGaSessionId({timeoutMs = 1500} = {}) {
  return gtagGet("session_id", timeoutMs)
}

// Capture ad-platform identifiers (GA4 client_id, Google gclid, Meta
// fbc/fbp) once per page-load and forward any newly-resolved values to
// the server. Fire-and-forget; never blocks page rendering.
async function syncTracking() {
  // read the ad-click params before the signed-in gate so anonymous ad
  // landings persist them until the first logged-in page load syncs them
  const gclid = readAndPersistTrackingParam("gclid")
  const fbc = readAndPersistTrackingParam("fbclid", fbclid =>
    `fb.1.${Math.floor(Date.now() / 1000)}.${fbclid}`
  ) || readCookie("_fbc")
  // opaque OpenAI ads attribution string, appended to the landing page URL
  // (the OpenAI pixel mirrors it into __oppref when it is installed)
  const oppref =
    readAndPersistTrackingParam("oppref") || readCookie("__oppref")

  if (!window.gon.currentUser) return

  const existing = window.gon.currentUser.tracking || {}
  const resolved = {}

  const gaClientId = await gtagGet("client_id")
  if (gaClientId != null && gaClientId !== existing.gaClientId) {
    resolved.gaClientId = gaClientId
  }

  if (gclid != null && gclid !== existing.gclid) {
    resolved.gclid = gclid
  }

  if (fbc != null && fbc !== existing.fbc) {
    resolved.fbc = fbc
  }

  const fbp = readCookie("_fbp")
  if (fbp != null && fbp !== existing.fbp) {
    resolved.fbp = fbp
  }

  if (oppref != null && oppref !== existing.oppref) {
    resolved.oppref = oppref
  }

  // browser reference set by the OpenAI pixel; passed through unchanged
  const obref = readCookie("__obref")
  if (obref != null && obref !== existing.obref) {
    resolved.obref = obref
  }

  if (Object.keys(resolved).length === 0) return

  ajax.put("/api/current_user", {tracking: resolved}).catch(() => {})
}

function readCookie(name) {
  const value = readRawCookie(name)
  return value ? decodeURIComponent(value) : null
}

// Read an ad-click identifier from the URL, persist to localStorage so it
// survives navigation, new tabs (email verification links open one) and
// return visits, and fall back to the stored value when the URL carries no
// param. A fresh URL value overwrites the stored one.
function readAndPersistTrackingParam(name, modifier) {
  const storageKey = `_kh_${name}`
  let fromUrl = new URLSearchParams(window.location.search).get(name)
  if (fromUrl) {
    if (modifier) fromUrl = modifier(fromUrl)
    try {
      window.localStorage.setItem(storageKey, fromUrl)
    } catch {
      // localStorage may be unavailable (Safari private mode etc.)
    }
    return fromUrl
  }
  try {
    return window.localStorage.getItem(storageKey)
  } catch {
    return null
  }
}

function _trackData(el, properties) {
  const data = {...el.dataset}
  if (!data.track) return

  properties = _executeIfFunction(properties, el) || {}
  _.merge(properties, _getDataProperties(data))
  const eventName = data.track.split(" ").join("_").toLowerCase()
  signals.emit(`kenhub.${eventName}`, properties)
  track(data.track, properties)
}

function _executeIfFunction(el, ...args) {
  if (typeof el === "function") return el(...args)
  return el
}

function _getDataProperties(data) {
  return _.reduce(
    data,
    (result, value, key) => {
      const trackingKey = key.replace(/^track/, "")
      if (trackingKey && trackingKey !== key) {
        result[trackingKey.toLowerCase()] = _castDataValue(value)
      }

      return result
    },
    {}
  )
}

// dataset only ever hands out strings, while the cash data() this replaced
// JSON-decoded them - numeric properties (data-track-percent, the
// announcement id) have to keep reaching the analytics as numbers
const JSON_NUMBER_REGEX = /^-?(0|[1-9]\d*)(\.\d+)?([eE][-+]?\d+)?$/

function _castDataValue(value) {
  if (value === "true") return true
  if (value === "false") return false
  if (value === "null") return null
  if (JSON_NUMBER_REGEX.test(value)) return Number(value)
  return value
}

function track(trackingEvent, properties = {}) {
  properties.locale = locale
  properties.path = window.location.pathname
  if (document.referrer) properties.lastPageReferrer = document.referrer
  properties = _.mapKeys(properties, (_v, k) => _.snakeCase(k))
  const propertiesWithoutNull =
    _.omitBy(properties, (v, _k) => v === null)
  amplitude.track(trackingEvent, propertiesWithoutNull)
  cioanalytics.track(trackingEvent, properties)
  window.gtag("event", trackingEvent, propertiesWithoutNull)
  _saveEventForTesting(trackingEvent, properties)
}

function _saveEventForTesting(event, properties = {}) {
  if (!window.gon.javascriptTestEnv) return
  if (!storage.enabled) return

  const events = storage.get("_kh_gi") || []
  events.unshift(_.extend({name: event}, properties))
  // eslint-disable-next-line no-console
  console.log(JSON.stringify(events))
  storage.set("_kh_gi", events)
}

const tracking = {
  trackPageView: (url) => {
    window.gtag("event", "page_view", {pageLocation: url})
  },
  trackLink: (e, el, properties) => {
    // when passing React's syntheticEvent from its callback,
    // `currentTarget` goes null inside the setTimeout because of issues
    // related to https://reactjs.org/docs/events.html#event-pooling
    // so extract `currentTarget` before the async event
    const href = el.getAttribute("href")
    const target = el.getAttribute("target")
    _trackData(el, properties)
    // lets the event to continue bubbling up if the url has the same domain
    // and we don't prevent turbo
    // note: turbo can still decide to do a reload but this will happen
    // after fetching the next page and then enough time has passed
    if (
      urlHelper.isSameDomain(href) &&
      !pageLoad.preventTurbo(href)
    ) {
      return true
    }

    timeouts.set(() => {
      // we defer the preventDefault decision to later because there might be
      // other callbacks which got registered later and might change it as well
      if (e.preventDefaultBehaviour) return

      if (target === "_blank") {
        window.open(href)
        return
      }
      window.location = href
    }, 500)
    return e.preventDefault()
  },

  // Marks the event as being tracked, stops the propagation and triggers the
  // event again after a timeout which then can propagate in a normal way
  // since the event was already marked
  trackForm: (e) => {
    const trackingEvent = e.currentTarget.dataset.track
    // this will skip the tracking for this event when the submit callback
    // was triggered after the timeout
    if (trackedEvents[trackingEvent]) {
      delete trackedEvents[trackingEvent]
      return true
    }
    trackedEvents[trackingEvent] = true
    _trackData(e.currentTarget, e.data?.properties)
    const form = e.currentTarget
    timeouts.set(
      () => form.dispatchEvent(
        new Event("submit", {bubbles: true, cancelable: true})
      ),
      500
    )
    // prevents calling any further callbacks for the same element
    e.stopImmediatePropagation()
    return false
  }
}

export default tracking
