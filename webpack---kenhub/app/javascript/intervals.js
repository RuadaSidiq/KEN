let intervals = []

export default {
  set: (...args) => {
    const interval = setInterval(...args)
    intervals.push(interval)
    return interval
  },

  remove: (interval) => {
    clearInterval(interval)
    return (intervals = intervals.filter(existing => existing !== interval))
  },

  removeAll: () => {
    for (const interval of intervals) clearInterval(interval)
    return (intervals = [])
  }
}
