import React, { useContext, useEffect, useState } from 'react'
import Notify from '../components/notify'
import './css/WSocket.css'
import { GlobalContext } from '../components/GlobalContext'
import { API } from '../api/general'
import { enrichGroupMessages, enrichDirectMessage } from '../utils/helpers'

export const WSContext = React.createContext()

const WSocket = ({ children, setUnreadCount }) => {
  const [messages, setMessages] = useState([])
  // currentChat .type{'direct' || 'group'} .id{number} .messages{[list of pending messages]}
  const { currentChat, setCurrentChat, ws } = useContext(GlobalContext)

  useEffect(() => {
    ws.onopen = () => console.log('Connected to the WebSocket!')

    // {"category":"notify-event","action":"new","objectId":"ID"}
    ws.onmessage = async (event) => {
      const wsMessage = JSON.parse(event.data)
      if (currentChat?.type == wsMessage.category) {
        if (currentChat.type == 'direct') {
          const messageId = Number(wsMessage.objectId)

          if (wsMessage.action === 'delete') {
            setCurrentChat((prev) => ({
              ...prev,
              messages: prev.messages?.filter(
                (m) => m.messageId !== messageId,
              ),
            }))
            return
          }

          const message = (
            await API('/dms', 'PUT', { messageId })
          ).DirectMessages
          if (message.sender.userId == currentChat.id) {
            if (wsMessage.action === 'modify') {
              setCurrentChat((prev) => ({
                ...prev,
                messages: prev.messages?.map((m) =>
                  m.messageId === messageId ? message : m,
                ),
              }))
            } else {
              setCurrentChat((prev) => ({
                ...prev,
                messages: [...prev.messages, message],
              }))
            }
            return
          }
        }

        if (currentChat.type == 'group') {
          const GroupMessage = (
            await API('/chats', 'PUT', {
              messageId: Number(wsMessage.objectId),
            })
          ).GroupChats
          if (GroupMessage.groupId == currentChat.id) {
            const enriched = await enrichGroupMessages([GroupMessage])
            setCurrentChat((prev) => ({
              ...prev,
              messages: [...prev.messages, enriched[0]],
            }))
            return
          }
        }
      }

      setMessages((oldMessages) => [wsMessage, ...oldMessages])
      if (wsMessage.category?.startsWith('notify')) {
        setUnreadCount((prev) => prev + 1)
      }
    }

    ws.onclose = () => console.log('Disconnected from the WebSocket!')
  }, [currentChat, ws])

  return (
    <>
      {children}
      <div className="inbox">
        {messages.map((message) => {
          return (
            <Notify
              key={`${message.category}_${message.objectId}`}
              message={message}
              setter={setMessages}
            />
          )
        })}
      </div>
    </>
  )
}

export default WSocket
