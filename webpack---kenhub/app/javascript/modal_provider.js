import React, {createContext, useContext, useState, useRef} from "react"
import {transitionDelay} from "./components/kenhub_modal"

const ModalContext = createContext()
export function useModal() {
  return useContext(ModalContext)
}

function ModalProvider({children}) {
  const [activeModal, setActiveModal] = useState(null)
  const timeoutRef = useRef(null)

  function openModal(modalId) {
    if (!activeModal) {
      disableScrolling()
      setActiveModal(modalId)
      return
    }

    if (activeModal) closeModal()
    // Wait for finishing animation to complete, then open new modal
    timeoutRef.current = setTimeout(() => {
      disableScrolling()
      setActiveModal(modalId)
    }, transitionDelay)
  }

  function closeModal() {
    enableScrolling()
    setActiveModal(null)
    clearTimeout(timeoutRef.current)
  }

  return (
    <ModalContext.Provider value={{activeModal, openModal, closeModal}}>
      {children}
    </ModalContext.Provider>
  )
}

function disableScrolling() {
  const scrollbarWidth =
    window.innerWidth - document.documentElement.clientWidth
  // react-modal provides the attribute bodyOpenClassName but we experienced
  // that it didn't  work reliable in all cases
  document.body.classList.add("modal-open")
  // prevents a flicker when the scrollbar disappears
  document.body.style.paddingRight = `${scrollbarWidth}px`
}

function enableScrolling() {
  document.body.classList.remove("modal-open")
  document.body.style.paddingRight = ""
}

export default ModalProvider
