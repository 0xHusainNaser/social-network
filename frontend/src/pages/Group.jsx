import React, { useEffect, useState } from 'react'
import { API } from '../api/general'
import { useNavigate, useParams } from 'react-router-dom'
import GroupMembers from '../components/GroupMembers'
import GroupEvents from '../components/GroupEvents'
import './css/Group.css'
import GroupPosts from '../components/GroupPosts'
import GroupChats from '../components/GroupChats'
import GroupSettings from '../components/GroupSettings'

const Group = ({ user }) => {
  const [group, setGroup] = useState(null)
  const [members, setMembers] = useState(null)
  const [tab, setTab] = useState('chat')
  const groupId = Number(useParams().id) || 0
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  //"Forbidden Operation"
  useEffect(() => {
    const asyncEffect = async () => {
      try {
        const data = (await API('/groups', 'PUT', { groupId })).Groups
        setGroup(data)
        const userId = (await API('/profile')).Profile.ID
        const memData = (await API('/members', 'PUT', { groupId, userId }))
          .GroupMembers
        setMembers(memData)
      } catch (error) {
        if (error.message.includes('Forbidden Operation'))
          return setMembers(null)
        setGroup(null)
      } finally {
        setLoading(false)
      }
    }
    asyncEffect()
  }, [groupId])

  useEffect(() => {
    if (!loading && !group) {
      navigate('/groups')
    }
  }, [loading, group, navigate])

  const currentTab = () => {
    switch (tab) {
      default:
      case 'chat':
        return <GroupChats groupId={groupId} user={user} />
        break
      case 'posts':
        return <GroupPosts groupId={groupId} user={user} />
        break
      case 'events':
        return <GroupEvents groupId={groupId} />
      case 'members':
        return <GroupMembers groupId={groupId} user={members} />
        break
    }
  }
  if (loading) return <div>Loading...</div>
  if (!group) return

  return (
    <div className={`group-page ${tab}`}>
      <div className="group-container">
        <div className="group-header">
          <div className="group-info">
            <h2>{group.title}</h2>

            <p className="group-description">{group.description}</p>

            <span className="group-date">Created: {group.timestamp}</span>
          </div>
        </div>
        {members ? (
          <>
            <div className="group-tabs">
              <button
                className={tab === 'chat' ? 'active' : ''}
                onClick={() => setTab('chat')}
              >
                Chat
              </button>

              <button
                className={tab === 'posts' ? 'active' : ''}
                onClick={() => setTab('posts')}
              >
                Posts
              </button>

              <button
                className={tab === 'events' ? 'active' : ''}
                onClick={() => setTab('events')}
              >
                Events
              </button>

              <button
                className={tab === 'members' ? 'active' : ''}
                onClick={() => setTab('members')}
              >
                Members
              </button>
            </div>
            <div className="group-content">{currentTab()}</div>
          </>
        ) : (
          <div>Only group members can access this content</div>
        )}
      </div>
    </div>
  )
}

export default Group
