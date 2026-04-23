import { meAPI, userAvatar } from '../api/auth'
import { getPostImageAPI } from '../api/post'

export function formatTimeAgo(dateString) {
  const inputDate = new Date(dateString)

  // ✅ add +3 hours
  inputDate.setHours(inputDate.getHours() + 3)

  const now = new Date()

  const diffMs = now - inputDate
  const diffSec = Math.floor(diffMs / 1000)
  const diffMin = Math.floor(diffSec / 60)
  const diffHour = Math.floor(diffMin / 60)
  const diffDay = Math.floor(diffHour / 24)
  const diffYear = Math.floor(diffDay / 365)

  if (diffSec < 60) return `${diffSec} sec`
  if (diffMin < 60) return `${diffMin} min`
  if (diffHour < 24) return `${diffHour} hour`
  if (diffDay < 365) return `${diffDay} day`

  return `${diffYear} year`
}

export const enrichPosts = async (posts) => {
  return Promise.all(
    posts.map(async (post) => {
      const imagePromise = post.HasImage
        ? getPostImageAPI(post.ID)
        : Promise.resolve(null)

      const userPromise = post.UserID
        ? meAPI({ userId: post.UserID, avatar: false })
        : Promise.resolve(null)

      const [image, user] = await Promise.all([imagePromise, userPromise])

      const userImage =
        user && user.Profile?.HasAvatar
          ? await userAvatar({ userId: post.UserID, avatar: true })
          : null

      return { ...post, image, user , userImage}
    })
  )
}