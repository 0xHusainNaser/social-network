import React, { use, useEffect, useState } from 'react'
import { useDraggable } from '@dnd-kit/core'
import meIcon from '../../../assets/icons/me.svg'
import { DeleteUser } from '../../../utils/administrator/funcs'
import Promote from './PromoteUser'
import Ban from './BanUser'

const UserItem = ({ user, from, myProfile, isBanned, users, setter, updateList, setUpdateList }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: user.ID.toString(),
      data: { from }
    })

  const style = {
    transform: transform
      ? `translate(${transform.x}px, ${transform.y}px)`
      : undefined,
    opacity: isDragging ? 0.6 : 1,
    padding: '12px',
    margin: '10px',
    borderRadius: '10px',
    background: '#1f1f1f',
    color: 'white'
  }

  const [tab, setTab] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [toBan, setToBan] = useState(false)
  const allRoles = ['owner', 'admin', 'moderator', 'user']
  const roles =
    myProfile?.Role === 'owner'
      ? allRoles
      : allRoles.slice(allRoles.indexOf(myProfile?.Role) + 1)

  const currentTab = () => {
    switch (tab) {
      case 'promote':
        return (
          <Promote
            userId={selectedUser}
            users={users}
            setter={setter}
            currentUserRole={myProfile.Role}
          />
        )
        break
      case 'ban':
        return (
          <Ban
            userId={selectedUser}
            setter={setter}
            users={users}
            updateList={updateList} setUpdateList={setUpdateList}
            toBan = {!isBanned}
            onClose={() => {
              setSelectedUser(null)
              setTab('')
            }}

          />
        )
        break

      default:
        break
    }
  }

  const canEdit =
    myProfile?.ID !== user.ID &&
    myProfile?.Role !== user.Role &&
    roles.includes(user.Role)

  return (
    <div ref={setNodeRef} style={style}>
      {/* Drag handle ONLY */}
      <div
        {...listeners}
        {...attributes}
        style={{
          cursor: 'grab',
          padding: '6px',
          background: '#333',
          borderRadius: '6px',
          marginBottom: '8px'
        }}
      >
        ⋮
      </div>

      {myProfile?.ID === user.ID && <img src={meIcon} alt="me" />}

      <p>ID: {user.ID}</p>
      <p>Username: {user.Username}</p>
      <p>Role: {user.Role}</p>

      {isBanned && <p>Expiry: {user.Expiry || 'Forever'}</p>}

      {canEdit && (
        <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
          <button
            onClick={(e) => {
              e.stopPropagation()
              setTab('promote')
              setSelectedUser(user.ID)
            }}
          >
            Edit Role
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation()
              setTab('ban')
              setSelectedUser(user.ID)
              setToBan(!isBanned)
            }}
          >
            {isBanned ? 'Unban' : 'Ban'}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation()
              DeleteUser(user.ID)
            }}
          >
            Delete
          </button>
        </div>
      )}

      {selectedUser === user.ID && currentTab && (
        <div style={{ marginTop: '10px' }}>{currentTab()}</div>
      )}
    </div>
  )
}

export default UserItem
