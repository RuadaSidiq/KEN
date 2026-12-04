import MediaQuery, {useMediaQuery} from "react-responsive"

export function useXsScreen() {
  return useMediaQuery({query: "(max-width: 479px)"})
}

export function useSmScreen() {
  return useMediaQuery({query: "(max-width: 763px)"})
}

export function useMdScreen() {
  return useMediaQuery({query: "(max-width: 1023px)"})
}

export function useLgScreen() {
  return useMediaQuery({query: "(min-width: 1024px)"})
}

export function useXlScreen() {
  return useMediaQuery({query: "(min-width: 1360px)"})
}

export function XsScreen({children}) {
  const isScreen = useXsScreen()

  return isScreen ? children : null
}

export function SmScreen({children}) {
  const isScreen = useSmScreen()

  return isScreen ? children : null
}

export function MdScreen({children}) {
  const isScreen = useMdScreen()

  return isScreen ? children : null
}

export function LgScreen({children}) {
  const isScreen = useLgScreen()

  return isScreen ? children : null
}

export function XlScreen({children}) {
  const isScreen = useXlScreen()

  return isScreen ? children : null
}

export default MediaQuery
