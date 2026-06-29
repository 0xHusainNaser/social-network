import React, { useEffect, useState } from 'react'
import { API } from '../api/general'
import { Link } from 'react-router-dom'
import crownIcon from '../assets/icons/crown.svg'
import medalIcon from '../assets/icons/medal.svg'
import './css/members.css'
import InviteList from './inviteList'
import './css/GroupMembers.css'
import { Plus, Settings } from 'lucide-react'
import ConfirmModal from './ConfirmModal'

//! INVITE MEMBER CSS

const GroupMembers = ({ groupId, user }) => {
  const [members, setMembers] = useState([])
  const [showUsers, setShowUsers] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const isOwner = user.role === 'owner'

  const [deleteModal, setDeleteModal] = useState({
    open: false,
    id: null,
    username: null
  })
  const showDeleteModal = async (postId) => {
    setDeleteModal({
      open: true,
      id: postId
    })
  }
  const hideDeleteModal = () => {
    setDeleteModal({
      open: false,
      id: null
    })
  }

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API('/members', 'PUT', { groupId })).GroupMembers
      setMembers(data)
    }
    asyncEffect()
  }, [])

  const Toggle = () => setShowUsers(!showUsers)
  const ToggleOn = () => setShowUsers(true)
  const ToggleOff = () => setShowUsers(false)

  const handleRoleChange = async (userId, role) => {
    try {
      const res = await API('/members', 'PATCH', { groupId, userId, role })
      setMembers((prev) =>
        prev.map((member) =>
          member.userId === userId ? { ...member, role } : member
        )
      )
    } catch (error) {}
  }

  const handleRemove = async (userId) => {
    try {
      const res = await API('/members', 'DELETE', { groupId, userId })
      setMembers((prev) => prev.filter((member) => member.userId !== userId))
    } catch (error) {}
  }

  return (
    <>
      <div className="group-members blue-box">
        <div className="group-members-header">
          <p>Total Members: {members.length}</p>

          {isOwner && (
            <button onClick={ToggleOn} className="edit-toggle">
              <Plus />
            </button>
          )}
        </div>

        <div className="member">
          {members?.map((member) => (
            <div
              key={member.userId}
              className={`member-row ${
                editingUser === member.userId ? 'expanded' : ''
              }`}
            >
              <div className="member-top">
                <div className="member-left">
                  <Link
                    to={`/profile/${member.userId}`}
                    className="username-link"
                  >
                    <span className="username">{member.username}</span>
                  </Link>

                  {member.role === 'owner' && (
                    <img src={crownIcon} className="role-icon" />
                  )}

                  {member.role === 'admin' && (
                    <img src={medalIcon} className="role-icon" />
                  )}
                </div>

                {isOwner && user.userId != member.userId && (
                  <button
                    className="gear-btn"
                    onClick={() =>
                      setEditingUser(
                        editingUser === member.userId ? null : member.userId
                      )
                    }
                  >
                    <Settings />
                  </button>
                )}
              </div>

              {isOwner && editingUser === member.userId && (
                <div className="member-edit-panel">
                  <select
                    value={member.role}
                    onChange={(e) =>
                      handleRoleChange(member.userId, e.target.value)
                    }
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>

                  <button
                    className="remove-btn"
                    onClick={() =>
                      setDeleteModal({
                        open: true,
                        id: member.userId,
                        username: member.username
                      })
                    }
                  >
                    Remove Member
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {showUsers && (
        <InviteList
          groupId={groupId}
          groupMembers={members}
          offSwitch={ToggleOff}
        />
      )}

      <ConfirmModal
        open={deleteModal.open}
        title={
          <span>
            Remove <span className="memberName">{deleteModal.username}</span>
          </span>
        }
        message="Are you sure you want to remove this member?"
        onConfirm={() => {
          handleRemove(deleteModal.id)
          hideDeleteModal()
        }}
        onCancel={hideDeleteModal}
      />
    </>
  )
}

export default GroupMembers
