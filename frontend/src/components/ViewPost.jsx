import { useEffect, useState } from 'react'
import { meAPI, userAvatar } from '../api/auth'
import { ImageFromBytes } from './ImageFromBytes'
import { viewPostsAPI, deletePostAPI, getPostImageAPI } from '../api/post'
import { formatTimeAgo, enrichPosts } from '../utils/helpers'
import defaultPfp from '../assets/images/default_pfp.jpg'
import deleteIcon from '../assets/icons/trash.svg'
import './css/ViewPost.css'
import ConfirmModal from './ConfirmModal'

//MAX BODY IS 250 char

export const ViewPost = ({ user, posts, setPosts }) => {
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    id: null
  })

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
      setPosts(posts.filter((post) => post.ID !== postId))
      console.log(res)
    } catch (error) {
      console.error(error)
    }
  }
  const showDeleteModal = async (postId) => {
    setDeleteModal({
      open: true,
      id: postId
    })
  }
  const hideDeleteModal = () => {
    setDeleteModal({
      open: false,
      id: null
    })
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
            <div className="post-userInfo">
              {post.userImage ? (
                <ImageFromBytes bytes={post.userImage} className="main-pfp" />
              ) : (
                <img
                  loading="lazy"
                  src={defaultPfp}
                  alt="Default Avatar"
                  className="main-pfp"
                />
              )}
              <div className="post-middle">
                <p className="post-username">{post?.user?.Profile?.Username}</p>
                <p className="post-date">{formatTimeAgo(post.CreatedAt)}</p>
              </div>
              {user && post?.user?.Profile?.ID === user.ID && (
                <button onClick={() => showDeleteModal(post.ID)}>
                  <img loading="lazy" src={deleteIcon} alt="Delete Post" />
                </button>
              )}
            </div>
            <p className="post-body">{post.Body}</p>
            {post.image && (
              <ImageFromBytes bytes={post.image} cName="main-pfp" />
            )}
          </div>
        ))}
        {deleteModal.open && (
          <ConfirmModal
            open={deleteModal.open}
            title="Delete Post"
            message="Are you sure you want to delete this post?"
            onConfirm={() => {
              deletePost(deleteModal.id)
              hideDeleteModal()
            }}
            onCancel={hideDeleteModal}
          />
        )}
      </div>
    </>
  )
}

const deleteConfirmation = (postId) => {
  if (window.confirm('Are you sure you want to delete this post?')) {
    deletePost(postId)
  }
}
