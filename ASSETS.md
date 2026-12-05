# What from the Kenhub zip is used in `site/`

The original save holds 885 files. This file lists every part of it and whether the standalone site uses it.

## Used in the site: every visual asset of the homepage

| Original file | In `site/` as | Where it appears |
|---|---|---|
| Pluto Sans regular, light, medium (`29357C_0/1/2`) | `assets/fonts/pluto-*.woff2` | All text |
| Pluto Sans light italic (`34DE92_0_0`) | `assets/fonts/pluto-light-italic.woff2` | Testimonial quotes |
| Kenhub logo (inline SVG in `index.html`) | `assets/img/logo.svg` | Top bar |
| `fav-*.svg`, `favicon-*.ico` | `assets/img/favicon.svg`, `favicon.ico` | Browser tab |
| `kenhub-192x192.png` + `manifest.json` | `assets/img/app-icon-192.png`, `manifest.webmanifest` | Installable app icon |
| `icons-*.svg` (Font Awesome sprite) | `assets/img/icons.svg` | Search, arrows, stars, trophy, quiz ✓/✗ |
| `home/hero_cartoon` | `assets/img/hero.webp` | Home hero |
| `home/hero_image` (realistic organs) | `assets/img/organs.webp` | Library and quizzes header |
| `home/hero_lead_magnet_en` | `assets/img/starter-bundle.webp` | Starter bundle section |
| `home/home_face` | `assets/img/face.jpg` | "Spend less time studying" |
| `home/home_devices` | `assets/img/devices.webp` | "Learn anywhere, anytime" |
| `home/index_header_background` | `assets/img/quiz-tablet.jpg` | "Test yourself" panel |
| `home/research`, `reviewed`, `trophy`, `scientifically_approved` | `assets/img/quality/*` | Quality commitment, footer |
| 6 × `success_stories/*_profile` | `assets/img/students/*.webp` | Real Kenhub students |
| 4 × `landing/study_field/sflp-avatar-*` | `assets/img/students/avatar-*.webp` | Hero "Trusted by 7.6M+" row |
| 5 partner logos (`index_*`) | `assets/img/logos/*` | Footer |
| 6 article thumbnails | `assets/img/topics/*.webp` | Topic cards and pages |
| 8 expert photos | `assets/img/experts/*.webp` | Our experts |
| `social/social_share_facebook` | `assets/img/share.webp` | Link preview image |
| Brand colours and type scale (`app/stylesheets/site/_variables.scss`) | `styles.css` `:root` tokens | Whole site |
| All homepage text (headlines, stories, quotes, expert names, blurbs) | `data.js`, `app.js` | Whole site |

## Not used, and why

| Original | Why it isn't in the standalone site |
|---|---|
| `www.googletagmanager.com`, `connect.facebook.net`, `googleads…`, `googleadservices…`, `google.com*`, `consent.cookiebot.com`, `bzrcdn.openai.com`, `cdn.jsdelivr.net` (14 files) | Third-party tracking, ads and cookie-consent scripts. The concept collects no data. |
| `cookie-*.svg` | Icon for the cookie-consent popup. There are no cookies to consent to. |
| `application-*.css` (388 KB) and `styles.module.scss` | Replaced by a clean 20 KB `styles.css`. The brand tokens were carried over. |
| `essential-*.js` + 40 `*-chunk-*.js` + `polyfills` | Compiled bundles for Kenhub's Rails app. They call Kenhub's servers (login, tracking, experiments) and won't run standalone. |
| `webpack---kenhub/app/javascript` (126 files) | Kenhub's front-end source: registration walls, login, paywalls, GrowthBook experiments, Helpscout, Rollbar. Every part needs their backend or is sign-in related, which this rebuild removes. |
| `webpack---kenhub/app/stylesheets` except `_variables.scss` | SCSS for the whole Kenhub product (dashboard, trainer, atlas, pricing). It can't compile without the rest of their build. The homepage look is re-created in `styles.css`. |
| `webpack---kenhub/node_modules` (600 files) | Third-party libraries (React, Stimulus, Turbo and so on). The site is plain JavaScript and needs none of them. |
| `serviceworker.js` | Caches Kenhub's own offline pages. Replaced by `site/sw.js`, which caches this site. |
| `29357C_0_0-subset` font | A cut-down copy of Pluto regular. The full font is already used. |
| `_DataURI` | A browser save artefact, not an asset. |
