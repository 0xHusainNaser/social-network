import React, { useEffect, useState } from 'react'
import NotificationItem from '../components/NotificationItem'

import './css/Notifications.css'
import { API } from '../api/general'
import { useParams } from 'react-router-dom'
export const PopupContext = React.createContext()

const selfDelete = (setter) => {
  return (id) => {
    setter((notifications) =>
      notifications.filter((item) => item.notificationId != id)
    )
  }
}

const Notifications = () => {
  const id = useParams().id || ''
  const [highLightId, setHighlight] = useState('')
  const [sent, setSent] = useState([])
  const [received, setReceived] = useState([])
  const [curPopup, setCurPopup] = useState({})
  useEffect(() => {
    // to set all notification as seen
    setHighlight(id)
    const fetchData = async () => {
      await API('/notifications', 'PATCH', {})
      const data = await API('/notifications')
      // const data = {
      //   Notifications: {
      //     sent: [
      //       {
      //         notificationId: '2d9d6d4e-5f82-4f1d-ae8c-001',
      //         senderId: 1,
      //         receiverId: 2,
      //         objectId: 10,
      //         object: 'follow',
      //         action: 'pending',
      //         isRead: false,
      //         createdAt: '2026-07-07 09:15:22'
      //       },
      //       {
      //         notificationId: '2d9d6d4e-5f82-4f1d-ae8c-002',
      //         senderId: 1,
      //         receiverId: 3,
      //         objectId: 11,
      //         object: 'follow',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-06 14:10:00'
      //       },
      //       {
      //         notificationId: '2d9d6d4e-5f82-4f1d-ae8c-003',
      //         senderId: 1,
      //         receiverId: 4,
      //         objectId: 25,
      //         object: 'request',
      //         action: 'pending',
      //         isRead: false,
      //         createdAt: '2026-07-05 18:42:13'
      //       },
      //       {
      //         notificationId: '2d9d6d4e-5f82-4f1d-ae8c-004',
      //         senderId: 1,
      //         receiverId: 5,
      //         objectId: 7,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-04 11:30:55'
      //       },
      //       {
      //         notificationId: '2d9d6d4e-5f82-4f1d-ae8c-005',
      //         senderId: 1,
      //         receiverId: 6,
      //         objectId: 8,
      //         object: 'invite',
      //         action: 'declined',
      //         isRead: true,
      //         createdAt: '2026-07-03 20:45:10'
      //       }
      //     ],
      //     received: [
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-101',
      //         senderId: 2,
      //         receiverId: 1,
      //         objectId: 50,
      //         object: 'follow',
      //         action: 'pending',
      //         isRead: false,
      //         createdAt: '2026-07-07 10:12:44'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-102',
      //         senderId: 3,
      //         receiverId: 1,
      //         objectId: 51,
      //         object: 'follow',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-06 16:25:31'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-103',
      //         senderId: 4,
      //         receiverId: 1,
      //         objectId: 52,
      //         object: 'request',
      //         action: 'pending',
      //         isRead: false,
      //         createdAt: '2026-07-06 08:40:12'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-104',
      //         senderId: 5,
      //         receiverId: 1,
      //         objectId: 53,
      //         object: 'request',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-05 13:14:56'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-105',
      //         senderId: 6,
      //         receiverId: 1,
      //         objectId: 54,
      //         object: 'request',
      //         action: 'declined',
      //         isRead: true,
      //         createdAt: '2026-07-05 09:18:20'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-106',
      //         senderId: 7,
      //         receiverId: 1,
      //         objectId: 60,
      //         object: 'invite',
      //         action: 'pending',
      //         isRead: false,
      //         createdAt: '2026-07-04 17:05:42'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-107',
      //         senderId: 8,
      //         receiverId: 1,
      //         objectId: 61,
      //         object: 'invite',
      //         action: 'accepted',
      //         isRead: true,
      //         createdAt: '2026-07-03 22:50:00'
      //       },
      //       {
      //         notificationId: '3e8f7c5b-6e91-4c2d-af8e-108',
      //         senderId: 9,
      //         receiverId: 1,
      //         objectId: 62,
      //         object: 'invite',
      //         action: 'declined',
      //         isRead: true,
      //         createdAt: '2026-07-02 19:33:41'
      //       }
      //     ]
      //   }
      // }
      const sentPacks = data.Notifications.sent.map((pack) => {
        return {
          sent: true,
          ...pack
        }
      })
      const receivedPacks = data.Notifications.received.map((pack) => {
        return {
          sent: false,
          ...pack
        }
      })
      setSent(sentPacks)
      setReceived(receivedPacks)
    }
    fetchData()
  }, [id])

  const hasReceived = received.length !== 0
  const hasSent = sent.length !== 0
  const hasNotifications = hasReceived || hasSent
  const pageClassName = [
    'notification-page',
    hasNotifications ? 'notification-page--filled' : 'notification-page--empty',
    hasReceived && hasSent
      ? 'notification-page--two-column'
      : 'notification-page--single-column'
  ].join(' ')

  const renderSection = (title, packs, setter) => (
    <div className="notify-section">
      <h3>{title}</h3>
      <div className="notify-items">
        {packs.map((pack) => (
          <NotificationItem
            key={pack.notificationId}
            data={pack}
            setter={selfDelete(setter)}
            highlight={pack.notificationId === highLightId}
          />
        ))}
      </div>
    </div>
  )

  return (
    <div className={pageClassName}>
      {hasReceived && renderSection('Received', received, setReceived)}
      {hasSent && renderSection('Sent', sent, setSent)}
      {!hasNotifications && (
        <div className="notify-empty notify-empty--page">
          <p>No notifications yet.</p>
        </div>
      )}
    </div>
  )
}

export default Notifications
