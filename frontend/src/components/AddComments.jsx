import React, { useState } from 'react'
import imgUp from '../assets/icons/img-upload2.svg'
import { API, FormAPI } from '../api/general'
import { enrichComment, getUserAndAvatar } from '../utils/helpers'
import { userInfo } from './Comments'

const AddComments = ({ postId, comments, setComments }) => {
  const [image, setImage] = useState(null)
  const [input, setInput] = useState('')
  const handleImageChange = (e) => {
    const file = e.target.files[0]

    if (file) {
      setImage({
        file,
        url: URL.createObjectURL(file)
      })
    }
  }
  const removeImage = () => {
    setImage(null)
  }

  const sendComment = async () => {
    const formData = new FormData()
    formData.append('postId', postId)
    formData.append('body', input)
    formData.append('image', image?.file)
    const id = (await FormAPI('/comments', formData)).Comments
    const newComment = (await API('/comments', 'PUT', { commentId: id }))
      .Comments

    const enriched = await enrichComment(newComment)
    const info = await getUserAndAvatar(enriched.UserID)
    enriched.user = {
      username: info.Username,
      avatar: info.avatar,
      hasAvatar: info.HasAvatar
    }
    setComments([enriched, ...comments])
    setInput('')
    setImage(null)
  }

  return (
    <>
    <div className="add-comments-section">
      <div className="add-comment">
       <input
          type="text"
          value={input}
          onChange={(e) => {
            setInput(e.target.value)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && input.trim()) {
              sendComment()
            }
          }}
          className="comment-input"
          placeholder="Add a comment"
        />
        {image && (
          <div className="image-preview">
            <div className="image-box">
              <img loading="lazy" src={image.url} alt="preview" />

              <button type="button" onClick={removeImage}>
                ✕
              </button>
            </div>
          </div>
        )}
        <label htmlFor="imgUp" className="upload-icon">
          <img loading="lazy" src={imgUp} alt="upload" />
        </label>
        <input
          type="file"
          id="imgUp"
          style={{ display: 'none' }}
          accept="image/*"
          name="image"
          onChange={(e) => {
            handleImageChange(e)
          }}
        />
        <button onClick={sendComment}>Add Comment</button>
      </div>
    </div>
    </>
  )
}

export default AddComments
