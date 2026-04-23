import { useEffect, useState } from 'react'
import { meAPI, userAvatar } from '../api/auth'
import { ImageFromBytes } from './ImageFromBytes'
import { viewPostsAPI, deletePostAPI, getPostImageAPI } from '../api/post'
import { formatTimeAgo, enrichPosts } from '../utils/helpers'
import defaultPfp from '../assets/images/default_pfp.jpg'
import './css/ViewPost.css'
export const ViewPost = ({posts, setPosts}) => {
  useEffect(() => {
    fetchPosts()
  }, [])
  const fetchPosts = async () => {
    
    const res = await viewPostsAPI()
    // console.log(res.data.Posts)


    const enriched = await enrichPosts(res.data.Posts)
    setPosts(enriched)
    
    // console.log("posts:",enrichPosts);
  }
  const deletePost = async (postId) => {
    try {
      const res = await deletePostAPI(postId)
      setPosts(posts.filter(post =>post.ID !== postId))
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
            {/* <p className="post-date">{post.CreatedAt}</p> */}
            <p className="post-body">{post.Body}</p>
            {post.image && <ImageFromBytes bytes={post.image} />}
            <button onClick={() => deletePost(post.ID)}>Delete Post</button>
          </div>
        ))}
      </div>
    </>
  )
}
