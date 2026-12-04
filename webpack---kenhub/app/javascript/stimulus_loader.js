import {Application} from "@hotwired/stimulus"
import registerControllersDynamically from "./register_controllers_dynamically"
import HelpscoutController from "./controllers/helpscout_controller"
import FadingBannerController from "./controllers/fading_banner_controller"
import ConfettiController from "./controllers/confetti_controller"
import DelaySubmitController from "./controllers/delay_submit_controller"
import ShopifyBuyButtonController from
  "./controllers/shopify_buy_button_controller"
import BounceModalController from "./controllers/bounce_modal_controller"
import SearchFieldController from "./controllers/search_field_controller"
import ApplicationController from "./controllers/application_controller"
import ShowButtonController from "./controllers/show_button_controller"
import SlideoutController from "./controllers/slideout_controller"
import HeadroomController from "./controllers/headroom_controller"
import SidebarController from "./controllers/sidebar_controller"
import OfflineController from "./controllers/offline_controller"
import ChangelogController from "./controllers/changelog_controller"
import TooltipController from "./controllers/tooltip_controller"
import CountdownController from "./controllers/countdown_controller"
import FlashController from "./controllers/flash_controller"
import ToastController from "./controllers/toast_controller"
import FactsTableController from "./controllers/facts_table_controller"
import LaddaController from "./controllers/ladda_controller"
import SparklesController from "./controllers/sparkles_controller"
import TabsController from "./controllers/tabs_controller"
import InfiniteScrollingController from
  "./controllers/infinite_scrolling_controller"
import ToggleVisibilityController from
  "./controllers/toggle_visibility_controller"
import ClampVisibilityController from
  "./controllers/clamp_visibility_controller"
import LanguageSelectionController from
  "./controllers/language_selection_controller"
import DashboardDueQuizzesController
  from "./controllers/dashboard_due_quizzes_controller"
import PopoverController from "./controllers/popover_controller"
import PaymentWarningModalController
  from "./controllers/payment_warning_modal_controller"
import TimeoutController from "./controllers/timeout_controller"
import TrialEndingController from "./controllers/trial_ending_controller"
import RecaptchaController from "./controllers/recaptcha_controller"
import PasswordResetController from "./controllers/password_reset_controller"
import DismissableController from "./controllers/dismissable_controller"
import SaleBannerController from "./controllers/sale_banner_controller"
import CookieConsentController from "./controllers/cookie_consent_controller"
import MoreFromKenhubController
  from "./controllers/more_from_kenhub_controller"
import FreeHourController from "./controllers/free_hour_controller"

function stimulusLoader() {
  const stimulus = Application.start()
  stimulus.registerActionOption("Y150", ({event}) => (
    event.type === "scroll" ? window.scrollY > 150 : true
  ))
  stimulus.register("confetti", ConfettiController)
  stimulus.register("tabs", TabsController)
  stimulus.register("flash", FlashController)
  stimulus.register("toast", ToastController)
  stimulus.register("facts_table", FactsTableController)
  stimulus.register("ladda", LaddaController)
  stimulus.register("tooltip", TooltipController)
  stimulus.register("countdown", CountdownController)
  stimulus.register("changelog", ChangelogController)
  stimulus.register("timeout", TimeoutController)
  stimulus.register("offline", OfflineController)
  stimulus.register("sidebar", SidebarController)
  stimulus.register("slideout", SlideoutController)
  stimulus.register("headroom", HeadroomController)
  stimulus.register("show_button", ShowButtonController)
  stimulus.register("application", ApplicationController)
  stimulus.register("search_field", SearchFieldController)
  stimulus.register("bounce_modal", BounceModalController)
  stimulus.register("fading_banner", FadingBannerController)
  stimulus.register("delay_submit", DelaySubmitController)
  stimulus.register("toggle_visibility", ToggleVisibilityController)
  stimulus.register("clamp_visibility", ClampVisibilityController)
  stimulus.register("language_selection", LanguageSelectionController)
  stimulus.register("infinite_scrolling", InfiniteScrollingController)
  stimulus.register("shopify_buy_button", ShopifyBuyButtonController)
  stimulus.register("dashboard_due_quizzes", DashboardDueQuizzesController)
  stimulus.register("helpscout", HelpscoutController)
  stimulus.register("payment_warning_modal", PaymentWarningModalController)
  stimulus.register("sale_banner", SaleBannerController)
  stimulus.register("popover", PopoverController)
  stimulus.register("trial_ending", TrialEndingController)
  stimulus.register("recaptcha", RecaptchaController)
  stimulus.register("password_reset", PasswordResetController)
  stimulus.register("sparkles", SparklesController)
  stimulus.register("dismissable", DismissableController)
  stimulus.register("cookie_consent", CookieConsentController)
  stimulus.register("more_from_kenhub", MoreFromKenhubController)
  stimulus.register("free_hour", FreeHourController)
  registerControllersDynamically(stimulus, routes)
}

/* eslint-disable camelcase */
const routes = {
  background_video: () =>
    import(
      /* webpackChunkName: "background_video_controller" */
      "./controllers/background_video_controller"
    ),
  study_unit: () =>
    import(
      /* webpackChunkName: "study_unit_controller" */
      "./controllers/study_unit_controller"
    ),
  study_unit_listing_item: () =>
    import(
      /* webpackChunkName: "study_unit_listing_item_controller" */
      "./controllers/study_unit_listing_item_controller"
    ),
  article: () =>
    import(
      /* webpackChunkName: "article_controller" */
      "./controllers/article_controller"
    ),
  atlas: () =>
    import(
      /* webpackChunkName: "atlas_controller" */
      "./controllers/atlas_controller"
    ),
  confirm_code: () =>
    import(
      /* webpackChunkName: "confirm_code_controller" */
      "./controllers/confirm_code_controller.js"
    ),
  course: () =>
    import(
      /* webpackChunkName: "course_controller" */
      "./controllers/course_controller.js"
    ),
  login: () =>
    import(
      /* webpackChunkName: "login_controller" */
      "./controllers/login_controller"
    ),
  registration: () =>
    import(
      /* webpackChunkName: "registration_controller" */
      "./controllers/registration_controller"
    ),
  password_requirements: () =>
    import(
      /* webpackChunkName: "password_requirements_controller" */
      "./controllers/password_requirements_controller"
    ),
  container: () =>
    import(
      /* webpackChunkName: "container_controller" */
      "./controllers/container_controller"
    ),
  custom_quiz_creator: () =>
    import(
      /* webpackChunkName: "custom_quiz_creator_controller" */
      "./controllers/custom_quiz_creator_controller"
    ),
  custom_quiz_summary: () =>
    import(
      /* webpackChunkName: "custom_quiz_summary_controller" */
      "./controllers/custom_quiz_summary_controller"
    ),
  saved_custom_quiz: () =>
    import(
      /* webpackChunkName: "saved_custom_quiz_controller" */
      "./controllers/saved_custom_quiz_controller"
    ),
  due_quiz: () =>
    import(
      /* webpackChunkName: "due_quiz_controller" */
      "./controllers/due_quiz_controller"
    ),
  profile_setup: () =>
    import(
      /* webpackChunkName: "profile_setup_controller" */
      "./controllers/profile_setup_controller.js"
    ),
  profile: () =>
    import(
      /* webpackChunkName: "profile_controller" */
      "./controllers/profile_controller.js"
    ),
  trainer: () =>
    import(
      /* webpackChunkName: "trainer_controller" */
      "./controllers/trainer_controller.js"
    ),
  search: () =>
    import(
      /* webpackChunkName: "search_controller" */
      "./controllers/search_controller"
    ),
  content_filter: () =>
    import(
      /* webpackChunkName: "content_filter_controller" */
      "./controllers/content_filter_controller"
    ),
  dashboard: () =>
    import(
      /* webpackChunkName: "dashboard_controller" */
      "./controllers/dashboard_controller"
    ),
  pricing: () =>
    import(
      /* webpackChunkName: "pricing_controller" */
      "./controllers/pricing_controller"
    ),
  checkout: () =>
    import(
      /* webpackChunkName: "checkout_controller" */
      "./controllers/checkout_controller"
    ),
  checkout_form: () =>
    import(
      /* webpackChunkName: "checkout_form_controller" */
      "./controllers/checkout_form_controller"
    ),
  subscription: () =>
    import(
      /* webpackChunkName: "subscription_controller" */
      "./controllers/subscription_controller"
    ),
  carousel: () =>
    import(
      /* webpackChunkName: "carousel_controller" */
      "./controllers/carousel_controller"
    ),
  interactive_quiz_page: () =>
    import(
      /* webpackChunkName: "interactive_quiz_page_controller" */
      "./controllers/interactive_quiz_page_controller"
    ),
  embedded_video: () =>
    import(
      /* webpackChunkName: "embedded_video_controller" */
      "./controllers/embedded_video_controller"
    ),
  embedded_study_session: () =>
    import(
      /* webpackChunkName: "embedded_study_session_controller" */
      "./controllers/embedded_study_session_controller"
    ),
  embedded_exam_quiz: () =>
    import(
      /* webpackChunkName: "embedded_exam_quiz_controller" */
      "./controllers/embedded_exam_quiz_controller"
    ),
  sample_quiz: () =>
    import(
      /* webpackChunkName: "sample_quiz_controller" */
      "./controllers/sample_quiz_controller"
    ),
  image_comparison: () =>
    import(
      /* webpackChunkName: "image_comparison_controller" */
      "./controllers/image_comparison_controller"
    ),
  anatomy_with_ai_toggle: () =>
    import(
      /* webpackChunkName: "anatomy_with_ai_toggle_controller" */
      "./controllers/anatomy_with_ai_toggle_controller"
    ),
  trial_extension: () =>
    import(
      /* webpackChunkName: "trial_extension_controller" */
      "./controllers/trial_extension_controller"
    ),
  translation_tool: () =>
    import(
      /* webpackChunkName: "translation_tool_controller" */
      "./controllers/translation_tool_controller"
    ),
  translation_preview: () =>
    import(
      /* webpackChunkName: "translation_preview_controller" */
      "./controllers/translation_preview_controller"
    ),
  tell_a_friend: () =>
    import(
      /* webpackChunkName: "tell_a_friend_controller" */
      "./controllers/tell_a_friend_controller"
    )
}
/* eslint-enable camelcase */
export default stimulusLoader
