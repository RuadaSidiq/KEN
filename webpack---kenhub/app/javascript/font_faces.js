// Font setup shared by the entry packs (essential.js and course.js):
// warms up the Pluto Sans faces and points the font CSS variables at them.
const FONTS = [
  "PlutoSansLight", "PlutoSansMedium", "PlutoSansRegular", "PlutoLightItalic"
]

// The warm-up is optional: Firefox throws or rejects with NS_ERROR_FAILURE
// when a face can't load, which must not stop the page init.
export async function loadFonts() {
  if (!("fonts" in document)) return

  await Promise.allSettled(
    FONTS.map(async(font) => document.fonts.load(`12px '${font}'`))
  )
}

export function setCssVariables() {
  document.documentElement.style
    .setProperty("--light", "PlutoSansLight, Helvetica, Arial, sans-serif")
  document.documentElement.style
    .setProperty("--medium", "PlutoSansMedium, Helvetica, Arial, sans-serif")
  document.documentElement.style
    .setProperty("--regular", "PlutoSansRegular, Helvetica, Arial, sans-serif")
  document.documentElement.style.setProperty(
    "--light-italic",
    "PlutoLightItalic, Helvetica, Arial, sans-serif"
  )
}
