import {AnalyticsBrowser} from "@customerio/cdp-analytics-browser"
import * as amplitude from "@amplitude/analytics-browser"
import cookiebot from "./cookiebot"

// Customer.io Data Pipelines (CDP) client. Instantiated up-front (without
// loading) so identify/track calls made before the user grants consent are
// buffered; the underlying analytics.js library is only fetched once
// loadCustomerIO() calls .load() after consent. See the "frameworks" guide:
// https://docs.customer.io/integrations/data-in/connections/javascript/
export const cioanalytics = new AnalyticsBrowser()

function initAmplitude() {
  amplitude.init(window.gon.amplitudeToken, undefined, {
    autocapture: {
      attribution: true,
      pageViews: false,
      sessions: true,
      formInteractions: false,
      fileDownloads: true,
      elementInteractions: false,
      pageUrlEnrichment: true,
      webVitals: false
    },
    trackingOptions: {
      ipAddress: false
    }
  })
}

function initGoogleAnalytics() {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function() {
    window.dataLayer.push(arguments);
  };
  window.gtag("js", new Date());
  window.gtag("config", window.gon.ga4Account);
}

function loadCustomerIO() {
  if (!window.gon.customerioWriteKey) return

  cioanalytics.load({writeKey: window.gon.customerioWriteKey})
}

function loadGoogleTagManager() {
  /* eslint-disable */
  (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({"gtm.start":
      new Date().getTime(),event:"gtm.js"});var f=d.getElementsByTagName(s)[0],
    j=d.createElement(s),dl=l!="dataLayer"?"&l="+l:'';j.async=true;j.src=
    "https://www.googletagmanager.com/gtm.js?id="+i+dl;
    if(f&&f.parentNode){f.parentNode.insertBefore(j,f);}else{(d.head||d.documentElement).appendChild(j);}
  })(window,document,"script","dataLayer",gon.googleTagManagerContainer);
  /* eslint-enable */
}

initGoogleAnalytics()

cookiebot.userGaveConsent().then(() => {
  loadCustomerIO()
  loadGoogleTagManager()
  // there is a way of initially optOut of the tracking but this would mean that
  // certain attributes and the start session even wouldn't be tracked
  initAmplitude()
})
