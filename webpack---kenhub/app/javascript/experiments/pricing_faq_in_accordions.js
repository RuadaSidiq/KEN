import {onPricingPage} from "./helpers"

export default function pricingFaqInAccordions() {
  if (!onPricingPage()) return
  if (!window.gb?.isOn("pricing_faq_in_accordion")) return

  document.body.classList.add("ab-pricing-faq-in-accordion")
  const faqRow = document.querySelector(".faq .l-flex-row")
  if (!faqRow) return

  faqRow.querySelectorAll(":scope > div:not([class])").forEach((wrapper) => {
    while (wrapper.firstChild) faqRow.insertBefore(wrapper.firstChild, wrapper)
    wrapper.remove()
  })

  Array.from(faqRow.children).forEach((child) => {
    if (child.tagName !== "H4") return

    const answer = child.nextElementSibling?.tagName === "P" ?
      child.nextElementSibling :
      null

    const faqItem = document.createElement("div")
    faqItem.className = "faq-item"

    faqRow.insertBefore(faqItem, child)
    faqItem.appendChild(child)
    if (answer) faqItem.appendChild(answer)
  })

  faqRow.querySelectorAll("h4").forEach((question) => {
    question.addEventListener("click", () => {
      question.classList.toggle("open")
    })
  })
}
