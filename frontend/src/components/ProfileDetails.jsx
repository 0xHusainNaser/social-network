import React, { useEffect, useRef, useState } from 'react'
import { API, ImageAPI } from '../api/general'
import { ImageFromBytes } from './ImageFromBytes'
import { GetFollowRequest, getUserAndAvatar, ObjEqual } from '../utils/helpers'
import { Link, useParams } from 'react-router-dom'

const ProfileDetails = ({ id, follows, setFollows, me }) => {
  const [details, setDetails] = useState({})
  const [isRequested, setIsRequested] = useState({exists: false, notificationId: ''})
  const info = useRef([])
  useEffect(() => {
    const asyncEffect = async () => {
      const data = await getUserAndAvatar(id)

      if (ObjEqual({ ...data, avatar: null }, { ...details, avatar: null }))
        return
      info.current = Object.entries(data)
      setDetails(data)
      const req = await GetFollowRequest(id)
      setIsRequested(req)
    }
    asyncEffect()
  }, [id])

  

  const follow = async () => {
    if (isRequested.exists) {
      await API("/notifications","DELETE",{notificationId:isRequested.notificationId})
      setIsRequested(false,"")
      return
    }
    try {
      const res = await API('/follows', 'POST', { userId: id })
      if (res.Follows === "Operation Completed Successfully") {
        setIsRequested(await GetFollowRequest(id))
        return
      }
      setFollows((prev) => ({
        ...prev,
        followers: {
          ...prev.followers,
          [id]: me.Username
        }
      }))

    } catch (error) {
      console.error(error)
    }
  }
  const unfollow = async () => {
    try {
      const res = await API('/follows', 'DELETE', { followedId: id })
      setFollows((prev) => {
        const updated = { ...prev.followers }
        delete updated[id]

        return {
          ...prev,
          followers: updated
        }
      })
    } catch (error) {
      console.error(error)
    }
  }
  if (!me) return
  const wanted = ['Username', 'Nickname', 'Bio']
  const following = Object.entries(follows.following)
  const followers = Object.entries(follows.followers)
  const followerUsernames = Object.values(follows.followers)

  

  return (
    <div className="profile-details-wrapper">
      <div className="profile-card">
        <div className="profile-avatar-wrapper">
          {details.HasAvatar ? (
            <ImageFromBytes bytes={details.avatar} className="profile-avatar" />
          ) : (
            <img
              loading="lazy"
              className="profile-avatar"
              src={details.avatar}
              alt="profile"
            />
          )}
        </div>

        <div className="profile-information">
          <div className="profile-actions">
            {id === 0 || id === me.ID ?  (
              <Link className="btn edit-btn">Edit Profile</Link>
            ) : followerUsernames.includes(me?.Username) ? (
              <button onClick={unfollow} className="unfollow-btn">
                Unfollow
              </button>
            ) : isRequested.exists ? 
            <button onClick={follow} className="unfollow-btn">
                Requested
              </button> : (
              <button onClick={follow} className="follow-btn">
                Follow
              </button>
            )}
          </div>
          <div className="profile-header">
            <div className="profile-name">
              <p className="username">{details.Username}</p>

              {details.Nickname && (
                <p className="nickname">@{details.Nickname}</p>
              )}
            </div>
          </div>

          {details.Bio && <p className="bio">{details.Bio}</p>}

          <div className="profile-stats">
            <span>
              <strong>{followers.length}</strong> Followers
            </span>
            <span>
              <strong>{following.length}</strong> Following
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileDetails
