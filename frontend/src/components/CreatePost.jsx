import './css/CreatePost.css'
import defaultPfp from '../assets/images/default_pfp.jpg'
import imgUp from '../assets/icons/img-upload2.svg'
import { useState, useRef } from 'react'
import { enrichPosts } from '../utils/helpers'
import { ImageFromBytes } from './ImageFromBytes'
import { API, FormAPI } from '../api/general'

export const CreatePost = ({ user, posts, setPosts ,groupId, location="" }) => {
  const [image, setImage] = useState(null)
  const [errMsg, setErrMsg] = useState('')
  const textareaRef = useRef(null)
  const [data, setData] = useState({
    header: 'header is here',
    body: '',
    privacy: 'public',
    groupId:groupId ? groupId : "",
    selected_users: '',
    image: ''
  })

  const handleInput = () => {
    const el = textareaRef.current
    el.style.height = 'auto' // reset height
    el.style.height = el.scrollHeight + 'px' // set new height
  }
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
  const handleSubmit = async (e) => {
    e.preventDefault()
    setImage(null)
    // if (!validateInput()) {
    //   return
    // }
    const formData = new FormData()
    Object.keys(data).forEach((key) => {
      formData.append(key, data[key])
    })

    try {
      const res = await FormAPI("/posts",formData)      
      setData({
        header: 'header is here',
        body: '',
        privacy: 'public',
        groupId:groupId ? groupId : "",
        selected_users: '',
        image: ''
      })
      
      const get = await API("/posts","PUT",{ postId: res.Posts})
      const newPost = [get.Posts, ...posts]
      const enriched = await enrichPosts(newPost)
      setPosts(enriched)
    } catch (error) {
      console.error(error)
    }
  }
  const handleInputsChange = (e) => {
    const name = e.target.name
    const value = name === 'image' ? e.target.files[0] : e.target.value
    setData((prevData) => ({
      ...prevData,
      [name]: value
    }))
  }

  const validateInput = () => {
    if (!data.body.trim()) {
      setErrMsg('Post content cannot be empty.')
      return false
    } 
    if (!data.header.trim()) {
      setErrMsg('Post header cannot be empty.')
      return false
    }
    if (data.privacy !== 'public' && data.privacy !== 'private') {
      setErrMsg('Invalid privacy setting.')
      return false
    }
    // header: 'header is here',
    // body: '',
    // privacy: 'public',
    // groupId: '',
    // selected_users: '',
    // image: ''
  }
  return (
    <div className={`create-post-container ${location}`}>
      <form
        className="create-post-card"
        method="POST"
        onSubmit={handleSubmit}
        action=""
      >
        {user.HasAvatar ? (
          <ImageFromBytes bytes={user.avatar} cName="main-pfp" />
        ) : (
          <img loading="lazy" className="main-pfp" src={user.avatar} alt="" />
        )}
        <div>
          <select
            onInput={handleInputsChange}
            defaultValue="public"
            name="privacy"
            id=""
          >
            <option value="public">Public</option>
            <option value="private">Private</option>
          </select>
          <textarea
            ref={textareaRef}
            className="content"
            placeholder="Write Here"
            name="body"
            id=""
            value={data.body}
            onInput={(e) => {
              handleInput(e)
              handleInputsChange(e)
            }}
          />
          {image && (
            <div className="image-preview">
              <div className="image-box">
                <img className='img-post-preview' loading="lazy"  src={image.url} alt="preview" />

                <button type="button" onClick={removeImage}>
                  ✕
                </button>
              </div>
            </div>
          )}
          <div className="submit-post-div">
            <label htmlFor="imgUp" className="upload-icon">
              <img loading="lazy"  src={imgUp} alt="upload" />
            </label>
            <input
              type="file"
              id="imgUp"
              style={{ display: 'none' }}
              accept="image/*"
              name="image"
              onChange={(e) => {
                handleImageChange(e)
                handleInputsChange(e)
              }}
            />
            <button className="post-btn" type="submit">
              Post
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
