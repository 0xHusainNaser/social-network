import React, { use, useEffect, useState } from 'react'
import Promote from './PromoteUser'
import Ban from './BanUser'
import { DeleteUser } from '../../../utils/administrator/funcs'
import { API } from '../../../api/general'
import meIcon from '../../../assets/icons/me.svg'
import UserItem from './UserItem'
import { useDroppable } from '@dnd-kit/core'
import { useNodeRef } from '@dnd-kit/utilities'

const UserList = ({ users, setter, isBanned = false, type, updateList, setUpdateList }) => {
  const { setNodeRef, isOver } = useDroppable({
    id: type
  })
  const [myProfile, setMyProfile] = useState(null)

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API('/profile')).Profile
      setMyProfile(data)
    }
    if (users.length) {
      const userIndex = users?.findIndex((user) => user.ID === myProfile?.ID)
      console.log(userIndex)

      if (userIndex > -1) {
        users?.unshift(users.splice(userIndex, 1)[0])
      }
    }
    asyncEffect()
  }, [users])

  return (
    <div className={`user-list-container`} ref={setNodeRef}>
      {users && (
        <>
          {isBanned ? <p>Banned Users</p> : <p>Active Users</p>}
          {users.map((user) => (
            // <div key={user.ID} className="red-box">
            //   {myProfile?.ID === user.ID && <img src={meIcon} alt="" />}
            //   <p>ID:{user.ID}</p>
            //   <p>Usernam:{user.Username}</p>
            //   <p>Role:{user.Role}</p>
            //   {isBanned && <p>Expiry:{user.Expiry}</p>}
            //   {myProfile?.ID !== user.ID && (
            //     <>
            //       {myProfile?.Role !== user.Role &&
            //         roles.includes(user.Role) && (
            //           <>
            //             <button
            //               onClick={() => {
            //                 setTab("promote");
            //                 setSelectedUser(user.ID);
            //               }}
            //             >
            //               Edit Role
            //             </button>
            //             <button
            //               onClick={() => {
            //                 setTab("ban");
            //                 setSelectedUser(user.ID);
            //                 setToBan(!isBanned);
            //               }}
            //             >
            //               {isBanned ? "Unban" : "Ban"}
            //             </button>
            //             <button onClick={() => DeleteUser(user.ID)}>
            //               Delete
            //             </button>
            //           </>
            //         )}
            //     </>
            //   )}
            //   {selectedUser === user.ID && <div>{currentTab()}</div>}
            // </div>
            <UserItem
              key={user.ID}
              user={user}
              from={type}
              myProfile={myProfile}
              isBanned={isBanned}
              users={users}
              setter={setter}
              updateList={updateList} setUpdateList={setUpdateList}
            />
          ))}
        </>
      )}
    </div>
  )
}

export default UserList
