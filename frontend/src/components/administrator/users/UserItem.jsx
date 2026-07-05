import React, { use, useEffect, useRef, useState } from 'react'
import { useDraggable } from '@dnd-kit/core'
import meIcon from '../../../assets/icons/me.svg'
import { DeleteUser } from '../../../utils/administrator/funcs'
import Promote from './PromoteUser'
import Ban from './BanUser'
import gripIcon from '../../../assets/icons/grip.svg'
import ConfirmModal from "../../ConfirmModal";

const UserItem = ({
  user,
  from,
  myProfile,
  isBanned,
  users,
  setter,
  updateList,
  setUpdateList
}) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: user.ID.toString(),
      data: { from }
    })
  const [deleteModal,setDeleteModal] = useState(false)
  const [tab, setTab] = useState('')
  const [selectedUser, setSelectedUser] = useState(null)
  const [toBan, setToBan] = useState(false)
  const allRoles = ['owner', 'admin', 'moderator', 'user']


  const menuRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setSelectedUser(null)
        setTab(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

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
            menuRef={menuRef}
          />
        )
        break
      case 'ban':
        return (
          <Ban
            userId={selectedUser}
            setter={setter}
            users={users}
            updateList={updateList}
            setUpdateList={setUpdateList}
            toBan={!isBanned}
            menuRef={menuRef}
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
  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,

    opacity: isDragging ? 0.75 : 1,

    transition: isDragging
      ? 'none'
      : 'transform 180ms ease, box-shadow 180ms ease',

    zIndex: isDragging ? 1000 : 'auto'
  }

  const canEdit =
    myProfile?.ID !== user.ID &&
    myProfile?.Role !== user.Role &&
    roles.includes(user.Role)

  return (
    <>
      <div className="user-item" ref={setNodeRef} style={style}>
        <div className="user-item-info">
          <div>
            <div className="user-meta">
              <p className="username">{user.Username} {myProfile?.ID === user.ID && (
                <img src={meIcon} className="meIcon" alt="me" />
              )}</p>
              <p className="role">{user.Role}</p>
            </div>
          </div>
          {isBanned && <p className="expiry">Expiry: <span>{user.Expiry || 'Forever'}</span></p>}
          <div>
            {canEdit && (
              <div className="item-buttons"  ref={menuRef}>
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
                    setDeleteModal(true)
                  }}
                >
                  Delete
                </button>
              </div>
            )}
            {selectedUser === user.ID && tab == 'promote' && <div>{currentTab()}</div>}
          </div>
        </div>

        <div className="grab" {...listeners} {...attributes}>
          <img src={gripIcon} alt="grab" />
        </div>
      </div>
      {selectedUser === user.ID && tab == 'ban' && <div>{currentTab()}</div>}
      {deleteModal && 
      <ConfirmModal 
        open={deleteModal}
        title={"Delete User"}
        message={`Are you sure want to delete ${user.Username}?`}
        onConfirm={() => {
          DeleteUser(user.ID)
          setDeleteModal(false)
        }}
        onCancel={() => setDeleteModal(false)}
      />
      }
    </>
  )
}

export default UserItem
