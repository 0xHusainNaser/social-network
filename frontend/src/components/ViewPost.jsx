import { useEffect, useState } from 'react'
import { meAPI, userAvatar } from '../api/auth'
import { ImageFromBytes } from './ImageFromBytes'
import { viewAllPostsAPI, deletePostAPI, getPostImageAPI } from '../api/post'
import { formatTimeAgo } from '../utils/helpers'
import defaultPfp from '../assets/images/default_pfp.jpg'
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
        let userImage = null

        if (post.HasImage) {
          image = await getPostImageAPI(post.ID)
          // console.log("image");
          // console.log(image);
          
        }

        if (post.UserID) {
          user = await meAPI({ userId: post.UserID, avatar: false })
          // console.log(user)
        }
        if (user.Profile.HasAvatar){
          userImage = await userAvatar({ userId: post.UserID, avatar: true })
          console.log(userImage)
        }

        return { ...post, image, user, userImage }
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
            <div className='post-userInfo'>
            {post.userImage ? <ImageFromBytes bytes={post.userImage} className="post-avatar" /> : <img src={defaultPfp} alt="Default Avatar" className="post-avatar" />}
              <p className="post-username">{post?.user?.Profile?.Username}</p>
            </div>
            <p className="post-date">{formatTimeAgo(post.CreatedAt)}</p>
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
