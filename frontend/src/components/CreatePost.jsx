import './css/CreatePost.css'
import defaultPfp from '../assets/images/default_pfp.jpg'
import imgUp from '../assets/icons/img-upload2.svg'
import { useState, useRef, useEffect } from 'react'
import { enrichPosts } from '../utils/helpers'
import { ImageFromBytes } from './ImageFromBytes'
import { API, FormAPI } from '../api/general'
import { createPortal } from 'react-dom'
import { X, Search, ImageUp  } from 'lucide-react'
import MentionInput from './MentionInput'

export const CreatePost = ({ user, posts, setPosts ,groupId, location="" }) => {
  const [image, setImage] = useState(null)
  const [errMsg, setErrMsg] = useState('')
  const textareaRef = useRef(null)
  const [data, setData] = useState({
    header: 'header is here',
    body: '',
    privacy: 'public',
    groupId:groupId ? groupId : "",
    selected_users: [],
    image: ''
  })

  const [showUserModal, setShowUserModal] = useState(false)
  const [allUsers, setAllUsers] = useState({})
  const [userSearch, setUserSearch] = useState('')
  const [loadingUsers, setLoadingUsers] = useState(false)

  const [imageSizeLimit, setImageSizeLimit] = useState(0)
  const [uploadedSize, setUploadedSize] = useState(0)

  useEffect(()=>{
    const asyncEffect = async () => {
      try {
        setImageSizeLimit((await API('/config/upload')).UploadConfig.maxFileSize)
      } catch (error) {
        log('Error fetching image size limit:', error)
      }
      
    }
    asyncEffect()
  },[])

  useEffect(() => {
    fetchUsers()
  }, [])

  const isOverLimit = data.body.length > 250

  const handleInput = () => {
    const el = textareaRef.current
    el.style.height = 'auto'
    el.style.height = el.scrollHeight + 'px'
  }
  const handleImageChange = (e) => {
    const file = e.target.files[0]

    if (file) {
      setImage({
        file,
        url: URL.createObjectURL(file)
      })
      setUploadedSize(file.size)
    }
  }
  const removeImage = () => {
    setImage(null)
    setData((prevData) => ({
      ...prevData,
      image: null
    }))
  }

  const fetchUsers = async () => {
    setLoadingUsers(true)
    try {
      const res = await API("/users")
      const users = res.Users || {}
      delete users[user.userId]
      setAllUsers(users)
    } catch (e) {
      console.error(e)
    }
    setLoadingUsers(false)
  }

  const openUserModal = () => {
    setShowUserModal(true)
    setUserSearch('')
    fetchUsers()
  }

  const toggleUser = (id) => {
    setData(prev => {
      const selected = prev.selected_users.includes(Number(id))
        ? prev.selected_users.filter(uid => uid !== Number(id))
        : [...prev.selected_users, Number(id)]
      return { ...prev, selected_users: selected }
    })
  }

  const removeSelectedUser = (id) => {
    setData(prev => ({
      ...prev,
      selected_users: prev.selected_users.filter(uid => uid !== Number(id))
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if(!validateInput())return
    setImage(null)
    const formData = new FormData()
    Object.keys(data).forEach((key) => {
      if (key === 'selected_users') {
        if (data.selected_users.length > 0) {
          formData.append('selected_users', data.selected_users.join(','))
        }
      } else {
        formData.append(key, data[key])
      }
    })

    try {
      const res = await FormAPI('/posts', formData)
      setData({
        header: 'header is here',
        body: '',
        privacy: 'public',
        groupId:groupId ? groupId : "",
        selected_users: [],
        image: ''
      })
      const el = textareaRef.current
      if (el) {
        el.style.height = 'auto'
      }

      const get = await API('/posts', 'PUT', { postId: res.Posts })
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
    if (data.privacy !== 'public' && data.privacy !== 'private' && data.privacy !== 'selected_users') {
      setErrMsg('Invalid privacy setting.')
      return false
    }
    if (data.privacy === 'selected_users' && data.selected_users.length === 0) {
      setErrMsg('Please select at least one user.')
      return false
    }
    if (uploadedSize > imageSizeLimit) {
      setErrMsg(`Image size exceeds the limit of ${formatBytes(imageSizeLimit)}.`)
      return false
    }
    setErrMsg('')
    return true
  }
  const formatBytes = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
};
  return (
    <div className={`create-post-container ${location}`}>
      <form
        className={`create-post-card ${isOverLimit ? 'error-border' : ''}`}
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
          {!groupId && (
          <>
          <select
            className="privacy-select"
            onChange={handleInputsChange}
            value={data.privacy}
            name="privacy"
          >
            <option value="public">Public</option>
            <option value="private">Private</option>
            <option value="selected_users">Selected Users</option>
          </select>
          </>)}
          
          <div className="textarea-container">
            <MentionInput
              textareaRef={textareaRef}
              className={`content ${isOverLimit ? 'overLimit' : ''}`}
              placeholder="Write Here"
              name="body"
              value={data.body}
              users={allUsers}
              onInput={(e) => {
                handleInput(e)
                handleInputsChange(e)
              }}
            />
            <p className={`char-counter ${isOverLimit ? 'overLimit' : ''}`}>
              {data.body.length} / 250
            </p>
          </div>
          {image && (
            <div className="image-box">
              <img className="img-post-preview" src={image.url} alt="preview" />

              <button type="button" onClick={() => removeImage()}>
                ✕
              </button>
              {uploadedSize > imageSizeLimit ? <p className="ereMsg"></p> : nil}
            </div>
          )}
          {data.privacy === 'selected_users' && (
            <div className="selected-users-area">
              <div className="selected-users-tags">
                {data.selected_users.length === 0 && (
                  <span className="no-users-selected">Click to select users</span>
                )}
                {data.selected_users.map(id => {
                  const name = allUsers[id] || `User ${id}`
                  return (
                    <span key={id} className="user-tag">
                      {name}
                      <button type="button" className="user-tag-remove" onClick={() => removeSelectedUser(id)}>×</button>
                    </span>
                  )
                })}
              </div>
              
            </div>
          )}
          <div className="submit-post-div">
            {data.privacy === "selected_users" && (
            <button type="button" className="select-users-btn" onClick={openUserModal}>
                Select Users
              </button>
            )}
            <label htmlFor="imgUp" className="upload-icon">
              {/* <img loading="lazy" src={imgUp} alt="upload" /> */}
              <ImageUp className="icon-img"/>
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
        {errMsg ? <p className="errMsg">{errMsg}</p>:null}
        </div>
      </form>

      {showUserModal && createPortal(
        <div className="modal-overlay" onClick={() => setShowUserModal(false)}>
          <div className="userPickerPopup" onClick={(e) => e.stopPropagation()}>
            <div className="userPicker-header">
              <h3>Select Users</h3>
              <button className="close-btn" onClick={() => setShowUserModal(false)}>
                <X />
              </button>
            </div>
            <div className="search-box">
              <Search className="search-icon" />
              <input
                type="text"
                placeholder="Search users..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
            </div>
              
            <div className="user-suggested-list">
              {loadingUsers ? (
                <div className="invite-empty">Loading users...</div>
              ) : (
                Object.entries(allUsers)
                  .filter(([id, name]) => name.toLowerCase().includes(userSearch.toLowerCase()))
                  .map(([id, name]) => (
                    <div
                      key={id}
                      className={`user-picker-row ${data.selected_users.includes(Number(id)) ? 'selected' : ''}`}
                      onClick={() => toggleUser(id)}
                    >
                      <span>{name}</span>
                      {data.selected_users.includes(Number(id)) && (
                        <span className="check-icon">✓</span>
                      )}
                    </div>
                  ))
              )}
            </div>
            <button className="" onClick={() => setShowUserModal(false)}>
                Confirm
              </button>
          </div>
        </div>,
        document.getElementById('modal-root')
      )}
    </div>
  )
}
