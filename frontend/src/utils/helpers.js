import { meAPI, userAvatar } from '../api/auth'
import { getPostImageAPI } from '../api/post'
import defaultPfp from '../assets/images/default_pfp.jpg'

// export function formatTimeAgo(dateString) {
//   const inputDate = new Date(dateString)

//   // ✅ add +3 hours
//   inputDate.setHours(inputDate.getHours() + 3)

//   const now = new Date()

//   const diffMs = now - inputDate
//   const diffSec = Math.floor(diffMs / 1000)
//   const diffMin = Math.floor(diffSec / 60)
//   const diffHour = Math.floor(diffMin / 60)
//   const diffDay = Math.floor(diffHour / 24)
//   const diffYear = Math.floor(diffDay / 365)

//   if (diffSec < 60) return `${diffSec} sec`
//   if (diffMin < 60) return `${diffMin} min`
//   if (diffHour < 24) return `${diffHour} hour`
//   if (diffDay < 365) return `${diffDay} day`

//   return `${diffYear} year`
// }

export function formatTimeAgo(dateString) {
  const inputDate = new Date(dateString)

  // add +3 hours
  inputDate.setHours(inputDate.getHours() + 3)

  const now = new Date()
  const diffMs = now - inputDate

  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffWeek = Math.floor(diffDay / 7)
  const diffYear = Math.floor(diffDay / 365)

  const plural = (value, unit) => `${value} ${unit}${value !== 1 ? 's' : ''}`

  if (diffSec < 60) return plural(diffSec, 'sec')
  if (diffMin < 60) return plural(diffMin, 'min')
  if (diffHour < 24) return plural(diffHour, 'hour')
  if (diffDay < 7) return plural(diffDay, 'day')

  // 1–2 weeks shown as weeks
  if (diffWeek <= 2) return plural(diffWeek, 'week')

  // after 2 weeks → full formatted date
  const pad = (n) => String(n).padStart(2, '0')

  const day = pad(inputDate.getDate())
  const month = pad(inputDate.getMonth() + 1)
  const year = inputDate.getFullYear()

  let hours = inputDate.getHours()
  const minutes = pad(inputDate.getMinutes())
  const ampm = hours >= 12 ? 'pm' : 'am'

  hours = hours % 12 || 12

  const time = `${hours}:${minutes}${ampm}`

  return `${day}/${month}/${year} • ${time}`
}

export const enrichPosts = async (posts) => {
  return Promise.all(
    posts.map(async (post) => {
      const imagePromise = post.HasImage
        ? getPostImageAPI(post.ID)
        : Promise.resolve(null)

      const userPromise = post.UserID
        ? meAPI(post.UserID)
        : Promise.resolve(null)

      const [image, user] = await Promise.all([imagePromise, userPromise])

      const userImage =
        user && user.Profile?.HasAvatar
          ? await userAvatar({ userId: post.UserID, avatar: true })
          : null

      return { ...post, image, user, userImage }
    })
  )
}

export const getUserAndAvatar = async (userId) => {
  const res = await meAPI(userId)
  const user = res.Profile

  const avatar = user.HasAvatar
    ? await userAvatar({ userId, avatar: true })
    : defaultPfp
  return { ...user, avatar }
}
