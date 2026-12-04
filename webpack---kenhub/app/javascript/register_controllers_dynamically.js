import StimulusControllerResolver from "stimulus-controller-resolver"

// The dynamic half of a Stimulus setup, shared by the loaders that start
// an application (stimulus_loader.js for the website, init_course.js for
// the course area): any controller identifier that is not statically
// registered resolves through the given routes map - name => () =>
// import(...) - loading its chunk on first use.
function registerControllersDynamically(stimulus, routes) {
  // the stimulus controller resolver calls the callback below for any found
  // controller data tags which aren't registered yet.
  // https://github.com/danieldiekmeier/stimulus-controller-resolver
  StimulusControllerResolver.install(stimulus, async name => {
    if (!name) return null

    if (!routes[name]) {
      throw new Error(`Can't find dynamic controller for ${name}`)
    }

    try {
      // dynamically load the controller module
      const module = await routes[name]()
      return module.default
    } catch (error) {
      getOfflineController(stimulus)?.showOfflineMessage()
      // eslint-disable-next-line no-console
      console.error(error)
      return null
    }
  })
}

function getOfflineController(stimulus) {
  return stimulus.getControllerForElementAndIdentifier(
    document.getElementById("offline_messages"),
    "offline"
  )
}

export default registerControllersDynamically
