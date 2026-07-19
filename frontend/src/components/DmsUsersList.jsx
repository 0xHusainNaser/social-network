import React, { useEffect, useRef, useState } from 'react'
import { API } from '../api/general'
import { useNavigate, useLocation } from 'react-router-dom'
import { formatTimeAgo } from '../utils/helpers'
import { Search } from 'lucide-react'

const DmsUsersList = ({ open, setOpen }) => {
  const [username, setUsername] = useState('')
  const [users, setUsers] = useState(null)
  const navigate = useNavigate()
  const location = useLocation()
  const [msg, setMsg] = useState([])
  const myUsername = useRef('')
  const [reloader, setReloader] = useState(false)

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API('/follows')).Follows
      setUsers(data)
      myUsername.current = (await API('/profile')).Profile.Username
    }
    asyncEffect()
  }, [])

  const usersList = users
    ? [
        ...new Map([
          ...Object.entries(users?.followers || {}),
          ...Object.entries(users?.following || {})
        ]).entries()
      ]
    : []

  useEffect(() => {
    if (!usersList.length) return

    const asyncEffect = async () => {
      const data = await Promise.all(
        usersList.map(async ([id, username]) => {
          try {
            const response = (
              await API('/dms', 'PUT', {
                userId: Number(id),
                steps: -1
              })
            ).DirectMessages

            const lastMessage =
              response && response.length > 0 ? response[0] : null
            return {
              id: Number(id),
              username,
              body:
                `${myUsername.current == lastMessage.sender.username ? 'You' : lastMessage.sender.username}: ${lastMessage?.body}` ||
                'No messages yet',
              createdAt: formatTimeAgo(
                lastMessage?.createdAt || new Date().toISOString()
              )
            }
          } catch (error) {
            return {
              id: Number(id),
              username,
              body: 'No messages',
              createdAt: ''
            }
          }
        })
      )
      setMsg(data)
    }

    asyncEffect()
  }, [users, reloader])

  const filteredUsers = msg
    ? msg
        .filter((user) =>
          user.username.toLowerCase().startsWith(username.toLowerCase())
        )
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
    : []
  const handleChange = (event) => {
    setUsername(event.target.value)
  }

  return (
    <div className={`dm-UsersList ${open ? 'open' : ''}`}>
      <div className="dm-search">
        <Search size={18} className="dm-search__icon" />
        <input
          type="text"
          placeholder="Search"
          value={username}
          onChange={handleChange}
        />
      </div>
      {filteredUsers.map((user) => (
        <div
          onClick={() => {
            navigate(`/dms/${user.id}`)
            setOpen(true)
            setReloader(!reloader)
          }}
          className="userList"
          key={user.id}
          id={location.pathname === `/dms/${user.id}` ? 'active-dm-user' : ''}
        >
          <p>@{user.username}</p>
          <p>{user.body}</p>
          <p>{user.createdAt}</p>
        </div>
      ))}
    </div>
  )
}

export default DmsUsersList
