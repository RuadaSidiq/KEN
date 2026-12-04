export function canShowFreeHourClock(user = window.gon.currentUser) {
  if (user?.role !== "free_hour") return false

  const endTime = freeHourEndTime(user)
  if (!endTime) return false

  return Date.now() <= endTime
}

export function freeHourTimeLeft(user = window.gon.currentUser) {
  const endTime = freeHourEndTime(user)
  if (!endTime) return 0

  return endTime - Date.now()
}

// Returns the absolute timestamp when the free hour ends.
export function freeHourEndTime(user = window.gon.currentUser) {
  if (!user?.freeHourStartedAt) return null

  return user.freeHourStartedAt * 1000 + window.gon.freeHourDuration
}

