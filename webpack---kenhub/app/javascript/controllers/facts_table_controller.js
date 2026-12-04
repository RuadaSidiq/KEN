/* global I18n */

import {Controller} from "@hotwired/stimulus"
import {wrap, unwrap} from "../dom_utils"

class FactsTableController extends Controller {
  connect() {
    tableQuiz(this.element)
  }
}

function tableQuiz(table) {
  const rows = Array.from(table.querySelectorAll("tr"))
  const cells = rows.flatMap(row =>
    Array.from(row.children).slice(1) // Skip first cell in each row
  )

  function startQuiz() {
    cells.forEach((cell) => {
      const cover = wrap(cell, "facts-table__cover")

      cover.addEventListener("click", function() {
        unwrap(this)
        if (quizIsFinished()) {
          const startButton = table.querySelector(".start-table-quiz")
          if (startButton) {
            startButton.textContent = I18n.t("js.table_quiz")
          }
        }
      })
    })
  }

  function quizIsFinished() {
    return !table.querySelectorAll(".facts-table__cover").length
  }

  function endQuiz() {
    const covers = table.querySelectorAll(".facts-table__cover")
    covers.forEach(unwrap)
  }

  const caption = table.querySelector("caption")
  if (caption) {
    if (!caption.querySelector(".facts-table__title")) {
      const title = wrap(caption, "facts-table__title")

      const startButton = document.createElement("a")
      startButton.className = "start-table-quiz"
      startButton.textContent = I18n.t("js.table_quiz")
      title.appendChild(startButton)
    }

    const startButton = caption.querySelector(".start-table-quiz")
    if (!startButton)  return

    startButton.addEventListener("click", function() {
      if (this.textContent === I18n.t("js.table_quiz")) {
        this.textContent = I18n.t("js.reveal_all")
        startQuiz()
      } else {
        this.textContent = I18n.t("js.table_quiz")
        endQuiz()
      }
    })
  }
}

export default FactsTableController
