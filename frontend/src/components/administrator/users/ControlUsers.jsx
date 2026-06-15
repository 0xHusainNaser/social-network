import React, { useEffect, useState } from 'react'
import { API } from '../../../api/general'
import Ban from './BanUser'
import UserList from './UserList'
import '../css/ControlUsers.css'

import { DndContext, closestCenter } from '@dnd-kit/core'

const ControlUsers = () => {
  const [users, setUsers] = useState([])
  const [bannedUsers, setBannedUsers] = useState([])

  const [pendingAction, setPendingAction] = useState(null)

  const [showBanModal, setShowBanModal] = useState(false)

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API('/admin/users'))['Admin-Users']
      console.log(data);
      

      setUsers(data.users)
      setBannedUsers(data.bannedUsers)
    }

    asyncEffect()
  }, [])

  users?.forEach((user, index) => {
    bannedUsers?.forEach((banned) => {
      if (banned.Username === user.Username) {
        users.splice(index, 1)
      }
    })
  })

  const handleDragEnd = (event) => {
    const { active, over } = event

    if (!over) return

    const userId = Number(active.id)
    const from = active.data?.current?.from
    const to = over.id

    if (!from || !to) return
    if (from === to) return

    setPendingAction({
      userId,
      from,
      to
    })

    setShowBanModal(true)
  }

  const closeBanModal = () => {
    setShowBanModal(false)
    setPendingAction(null)
  }

  const banProps =
    pendingAction?.to === 'active'
      ? {
          userId: pendingAction?.userId,
          users: bannedUsers,
          setter: setBannedUsers,
          updateList: users,
          setUpdateList: setUsers,
          toBan: false
        }
      : {
          userId: pendingAction?.userId,
          users: users,
          setter: setUsers,
          updateList: bannedUsers,
          setUpdateList: setBannedUsers,
          toBan: true
        }

  return (
    <>
      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div className="control-users-page">
          <h1>Control Users</h1>

          <div className="control-user">
            <UserList
              users={users}
              setter={setUsers}
              updateList={bannedUsers}
              setUpdateList={setBannedUsers}
              type="active"
            />
            <UserList
              users={bannedUsers}
              setter={setBannedUsers}
              updateList={users}
              setUpdateList={setUsers}
              isBanned={true}
              type="banned"
            />
          </div>
        </div>
      </DndContext>

      {showBanModal && pendingAction && (
        <Ban {...banProps} onClose={closeBanModal} />
      )}
    </>
  )
}

export default ControlUsers
