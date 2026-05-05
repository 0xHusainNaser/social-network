import React, { useEffect, useRef, useState } from 'react'
import { API, ImageAPI } from '../api/general'
import { ImageFromBytes } from './ImageFromBytes'
import { getUserAndAvatar, ObjEqual } from '../utils/helpers'
import { Link, useParams } from 'react-router-dom'

const ProfileDetails = ({ id, follows }) => {
  const [details, setDetails] = useState({})
  const info = useRef([])
  useEffect(() => {
    const asyncEffect = async () => {
      const data = await getUserAndAvatar(id)

      if (ObjEqual({ ...data, avatar: null }, { ...details, avatar: null }))
        return
      info.current = Object.entries({
        ...data,
        Nickname: 'nickname',
        Bio: 'this is bio of the profile'
      })
      setDetails({
        ...data,
        Nickname: 'nickname',
        Bio: 'this is bio of the profile'
      })
      console.log(data)
    }
    asyncEffect()
  }, [id])
  const wanted = ['Username', 'Nickname', 'Bio']
  const following = Object.entries(follows.following)
  const followers = Object.entries(follows.followers)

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
            <Link className="btn edit-btn">Edit Profile</Link>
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
