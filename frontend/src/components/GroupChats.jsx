import React, { useContext, useEffect, useRef, useState } from 'react'
import { GlobalContext } from '../components/GlobalContext'
import { API, FormAPI } from '../api/general'
import { enrichGroupMessages } from '../utils/helpers'
import { ImageFromBytes } from './ImageFromBytes'
import defaultPfp from '../assets/images/default_pfp.jpg'
import imgUp from '../assets/icons/img-upload2.svg'
import './css/GroupChat.css'

const GroupChats = ({ groupId, user }) => {
  const { currentChat, setCurrentChat } = useContext(GlobalContext)
  const [messages, setMessages] = useState([])
  const [inputted, setInput] = useState('')
  const [image, setImage] = useState(null)
  const [sending, setSending] = useState(false)
  const chatRef = useRef(null)

  useEffect(() => {
    setCurrentChat({ type: 'group', id: groupId, messages: [] })
    if (!groupId) return
    const asyncEffect = async () => {
      const prevChat = (await API('/chats', 'PUT', { groupId })).GroupChats
      const enriched = await enrichGroupMessages(prevChat)
      setMessages(enriched)
    }
    asyncEffect()
    return () => {
      setCurrentChat({})
    }
  }, [groupId])

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [messages, currentChat?.messages])

  const sendMessage = async (imageFile = image?.file || undefined) => {
    if (sending) return

    if (!inputted && !imageFile) return // prevent empty send early

    setSending(true)

    try {
      const formData = new FormData()
      formData.append('groupId', groupId.toString())
      formData.append('body', inputted || '')

      if (imageFile) {
        formData.append('image', imageFile)
      }

      const messageId = (await FormAPI('/chats', formData)).GroupChats
      const sent = (await API('/chats', 'PUT', { messageId })).GroupChats

      const enrichedSent = await enrichGroupMessages([sent])

      setCurrentChat((prev) => ({
        ...prev,
        messages: [...(prev.messages || []), enrichedSent[0]]
      }))

      setInput('')
      setImage(null)
    } catch (err) {
      console.error(err)
    } finally {
      setSending(false)
    }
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
  const colors = [
    '#5865f2',
    '#f43f5e',
    '#22c55e',
    '#eab308',
    '#06b6d4',
    '#a855f7',
    '#f97316'
  ]
  function getUserColor(userId) {
    let hash = 0

    for (let i = 0; i < userId.length; i++) {
      hash = userId.charCodeAt(i) + ((hash << 5) - hash)
    }

    return colors[Math.abs(hash) % colors.length]
  }

  const allMessages = [...messages, ...(currentChat?.messages || [])].sort(
    (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
  )

  const getDateLabel = (dateString) => {
    const date = new Date(dateString)
    const today = new Date()
    const yesterday = new Date()
    yesterday.setDate(today.getDate() - 1)

    if (date.toDateString() === today.toDateString()) {
      return 'Today'
    }

    if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday'
    }

    return date.toLocaleDateString([], {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    })
  }

  return (
    <div className="group-chat-page">
      <div className="group-chat-tab">
        <div className="group-chat-container" ref={chatRef}>
          {allMessages.map((message, index) => {
            const prev = allMessages[index - 1]

            const showDate =
              !prev ||
              new Date(prev.timestamp).toDateString() !==
                new Date(message.timestamp).toDateString()

            const showUser =
              message.userId !== user.ID &&
              (!prev || prev.userId !== message.userId)

            const time = new Date(message.timestamp).toLocaleTimeString([], {
              hour: 'numeric',
              minute: '2-digit',
              hour12: true
            })

            return (
              <React.Fragment key={message.messageId}>
                {showDate && (
                  <div className="chat-date-divider">
                    <span>{getDateLabel(message.timestamp)}</span>
                  </div>
                )}

                <div
                  className={`group-chat-bubble ${
                    message.userId === user.ID ? 'sent' : 'received'
                  }`}
                >
                  {showUser && (
                    <div className="group-chat-user-info">
                      {message.user.avatar ? (
                        <ImageFromBytes
                          bytes={message.user.avatar}
                          cName="main-pfp"
                        />
                      ) : (
                        <img src={defaultPfp} className="main-pfp" />
                      )}

                      <p
                        style={{
                          color: getUserColor(message.userId)
                        }}
                      >
                        {message.user.username}
                      </p>
                    </div>
                  )}

                  <div className="message-content">
                    {message.body && <p>{message.body}</p>}

                    {message.hasImage && (
                      <ImageFromBytes cName="img-dm" bytes={message.image} />
                    )}

                    <span className="group-chat-time">{time}</span>
                  </div>
                </div>
              </React.Fragment>
            )
          })}
        </div>
        {image && (
          <div className="image-preview-group">
            <div className="image-box">
              <img
                className="img-preview"
                loading="lazy"
                src={image.url}
                alt="preview"
              />

              <button
                type="button"
                className="remove-image-btn"
                onClick={removeImage}
              >
                ✕
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="dm-input-area">
        <label htmlFor="imgUp" className="upload-icon-dm">
          <img loading="lazy" src={imgUp} alt="upload" />
        </label>
        <input
          type="file"
          id="imgUp"
          hidden
          accept="image/*"
          name="image"
          onChange={(e) => {
            handleImageChange(e)
          }}
        />
        <input
          type="text"
          placeholder="Type a message..."
          className="message-input"
          value={inputted}
          onChange={(e) => {
            setInput(e.target.value)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              sendMessage()
            }
          }}
        />
        <button
          id="submit-btn"
          className="submit-btn"
          type="button"
          onClick={sendMessage}
        >
          Send
        </button>
      </div>
    </div>
  )
}
export default GroupChats
