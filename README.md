# Kenhub concept: standalone rebuild

**Live:** https://ken-bay.vercel.app/site/ (or the root URL once Vercel redeploys with `vercel.json`)

`site/` is a from-scratch static rebuild that uses only the assets from the original homepage save (see [ASSETS.md](ASSETS.md) for exactly what is and isn’t used):
no backend, no sign-in, no links out to kenhub.com. Plain HTML, CSS and JavaScript, no build step.

| Page | What it does |
|---|---|
| `#/` Home | Redesigned homepage: hero, student stories, benefits, quality, content, testimonials, experts |
| `#/library` | All topics with search and region filters, plus your quiz progress |
| `#/quizzes` | The same library, framed around testing yourself |
| `#/topic/<slug>` | Overview sections, key facts and a multiple-choice quiz with instant feedback |
| `#/experts` | The expert team |

Quiz best scores are saved in the browser (localStorage), so no account is needed.
Content lives in `site/data.js`: add a topic by adding an object there and an image in `site/assets/img/topics/`.

Run locally: `cd site && python3 -m http.server 8000`, then open http://localhost:8000

A small banner and footer note mark it as a design concept, not the official Kenhub website.

---

# Kenhub homepage: UI refresh

## What's in this folder

| Path | What it is |
|---|---|
| `www.kenhub.com/index.html` | The homepage with the UI refresh applied. Production URLs are unchanged. |
| `www.kenhub.com/assets/ui-refresh.css` | **New.** All visual changes are in this one stylesheet (about 600 lines, commented by section). |
| `www.kenhub.com/preview.html` | A local preview copy. Assets load from this folder and page links go to the live site. Rebuild it with `python3 make_preview.py www.kenhub.com/index.html www.kenhub.com/preview.html`. |
| `screenshots/` | Before and after screenshots at desktop (1440px) and mobile (390px) widths. |
| `www.kenhub.com/assets/thumbnails/` | Local copies of the article and expert thumbnails (the live site serves these from `/thumbor/...`). |
| Everything else | The original archive, kept file for file. |

To preview, serve the folder rather than opening the file directly. That way the icon sprite and fonts load:

```bash
cd kenhub-improved/www.kenhub.com && python3 -m http.server 8000
```

Then open http://localhost:8000/preview.html.

## Everything is kept (checked automatically)
- **Files:** none removed. 29 were added: `ui-refresh.css`, `preview.html` and 27 images that the original archive linked to but didn't include (logos, quality icons, article and expert thumbnails, favicon, polyfills).
- **HTML:** all 138 `src`/`href` URLs, the 6 script tags (Cookiebot, essential.js, GTM and so on), the 151 class names and the 10 ids are still there.
- **Text:** all visible copy is identical, word for word (792 words).
- **Behaviour:** the Stimulus controllers, `data-track` analytics attributes and A/B experiment classes (`ab-home-*`) are unchanged.

## Visual changes (`ui-refresh.css`)
Everything is scoped to `body.home`, so other pages are unaffected. The brand colours (#09f, #3a5062, #5ed29f) and the Pluto Sans fonts stay the same.

1. **Top navigation (desktop):** the bar is now 72px tall and sticky, with a blurred slate background. The logo sits inside the bar instead of hanging over the hero, and the tagline is visible. Links have larger click targets, and **Register** is now a primary button.
2. **Hero:** a subtle blue and green gradient, a larger headline with a gradient on "faster", and a bigger pill-shaped CTA.
3. **Buttons:** pill shape with a soft shadow, plus hover and press states.
4. **Real Kenhub students:** each story is now a card with a hover effect. The field of study is shown as a pill tag instead of the old highlighter-style mark.
5. **Benefits:** proper check icons with a soft ring. The "Test yourself" panel no longer spills past the video frame, and the video has rounded corners.
6. **Call-out bands:** rounded corners with a gradient background.
7. **Quality commitment:** three matching tiles.
8. **Explore our content:** white article cards with rounded corners, a lift on hover, a slight image zoom, and a blue "Read article →" link in place of the grey underlined text.
9. **Testimonials:** quote cards with a decorative quotation mark.
10. **Experts:** a tinted section background with framed avatars and a hover effect.
11. **Footer:** links are no longer all underlined (they underline on hover), headings are clearer, partner logos are grey and turn to colour on hover, and the social icons are now visible glyphs instead of blank grey circles.
12. **Wider layout on desktop:** the container is 1120px instead of 940px from 1024px wide upward. Tablet and mobile widths are unchanged.

## Accessibility changes (`index.html`, additions only)
- A "Skip to main content" link and a `<main id="main-content">` landmark.
- The top bar is a `<nav aria-label="Main">`, and both logos have the accessible name "Kenhub home".
- The mobile menu button has `role="button"`, `tabindex="0"`, `aria-label` and `aria-controls`, and it opens with **Enter** as well as a click. The language switcher can be reached with the keyboard.
- Content images now have `alt` text: the hero, the illustrations, the devices image and the partner logos. The decorative check icons have `aria-hidden`.
- Social links have names screen readers can announce, and they open in a new tab with `rel="noopener"`.
- Visible `:focus-visible` outlines throughout, and animations are turned off when the user has `prefers-reduced-motion` set.

## How to integrate into the Rails app
1. Add `ui-refresh.css` to the asset pipeline. Load it after `application.css`, or append it to the home page stylesheet.
2. Apply the small markup changes above to the home view and layout partials. They are all attribute additions, plus the `<main>` and `<nav>` tag changes.
3. **Rollback:** remove the stylesheet link.

## Before you merge, check
- **The "Register" button style** relies on Register being the last item in the top bar. If logged-in users see a different last item, add a dedicated class to that link instead.
- **The 1120px container** only applies on the homepage. Check that the hero image A/B variant (`ab-home-page-image`) still looks right at the new width.
- **Real browsers:** this was checked in Chromium only. Test in Safari and Firefox before shipping.
