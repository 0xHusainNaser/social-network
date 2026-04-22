import { useEffect, useState } from 'react'
import { meAPI } from '../api/auth'
import { ImageFromBytes } from './ImageFromBytes'
import { viewAllPostsAPI, deletePostAPI, getPostImageAPI } from '../api/post'
import { formatTimeAgo } from '../utils/helpers'
import './css/ViewPost.css'
export const ViewPost = () => {
  const [posts, setPosts] = useState([])
  useEffect(() => {
    fetchPosts()
  }, [])
  const fetchPosts = async () => {
    const res = await viewAllPostsAPI()
    console.log(res)

    const enrichedPosts = await Promise.all(
      res.data.Posts.map(async (post) => {
        let image = null
        let user = null

        if (post.HasImage) {
          image = await getPostImageAPI(post.ID)
        }

        if (post.UserID) {
          user = await meAPI({ userId: post.UserID, avatar: false })
          console.log(user)
        }
        if (user.Profile.HasAvatar){
          user = await meAPI({ userId: post.UserID, avatar: true })
          console.log(user)
        }

        return { ...post, image, user }
      })
    )

    setPosts(enrichedPosts)
  }
  const deletePost = async (postId) => {
    try {
      const res = await deletePostAPI(postId)
      console.log(res)
    } catch (error) {
      console.error(error)
    }
  }
  const getImage = async (postId) => {
    try {
      const res = await getPostImageAPI(postId)
      console.log(res)
    } catch (error) {
      console.error(error)
    }
  }

  return (
    <>
      <div className="posts-containers">
        {posts?.map((post) => (
          <div key={post.ID} className="post-card">
            <div>
              <p className="post-username">{post.user.Profile.Username}</p>
            </div>
            {/* <p className="post-date">{formatTimeAgo(post.CreatedAt)}</p> */}
            <p className="post-date">{post.CreatedAt}</p>
            <p className="post-body">{post.Body}</p>
            {post.image && <ImageFromBytes bytes={post.image} />}
            <button onClick={() => deletePost(post.ID)}>Delete Post</button>
          </div>
        ))}
      </div>
    </>
  )
}
