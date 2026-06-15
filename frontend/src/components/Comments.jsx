import React, { useEffect, useRef, useState } from 'react'
import './css/Comment.css'
import {
  enrichComment,
  formatTimeAgo,
  getUserAndAvatar
} from '../utils/helpers'
import { API } from '../api/general'
import Reactions from './Reactions'
import { ImageFromBytes } from './ImageFromBytes'
import { data, Link, useNavigate } from 'react-router-dom'
import defaultPfp from '../assets/images/default_pfp.jpg'
import AddReport from './AddReport'

const enrichComments = async (comments, setComments) => {
  if (!comments) return
  const m = await Promise.all(
    comments.map(async (comment) => await enrichComment(comment))
  )
  setComments(m)
}

export const userInfo = async (comments) => {
  const temp = await Promise.all(
    comments?.map(async (comment) => {
      const info = await getUserAndAvatar(comment.UserID)

      comment.user = {
        username: info.Username,
        avatar: info.avatar,
        hasAvatar: info.HasAvatar
      }
      return comment
    })
  )
  return temp
}

const Comments = ({
  postId,
  comments,
  setComments,
  reportedComment = null
}) => {
  if (!postId) return
  // const [comments, setComments] = useState([]);
  const navigate = useNavigate()
  const [showReportModel, setShowReportModal] = useState({
    open: false,
    id: null
  })
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API('/comments', 'PUT', { postId })).Comments
      setComments(data.reverse())
      const info = await userInfo(data, setComments)
      await enrichComments(info, setComments)
    }
    asyncEffect()
  }, [])


  return (
    <>
      <div className="post-comments" >
        {comments?.map((comment) => {
          return (
            <div
              key={comment.ID}
              className={reportedComment === comment.ID ? 'red-border' : ''}
            >
              <div className="comment-userInfo">
                <Link
                  className="comment-userInfo"
                  to={`/profile/${comment.UserID}`}
                >
                  {comment?.user?.hasAvatar ? (
                    <ImageFromBytes
                      bytes={comment.user.avatar}
                      cName="main-pfp comment-pfp"
                    />
                  ) : (
                    <img
                      loading="lazy"
                      src={defaultPfp}
                      alt="Default Avatar"
                      className="main-pfp comment-pfp"
                    />
                  )}
                  <p>{comment?.user?.username}</p>
                </Link>
              </div>
              <p>{comment.Body}</p>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setShowReportModal({ open: true, id: comment.ID })
                }}
                >
                Report
              </button>
              {comment.image && (
                <ImageFromBytes bytes={comment.image} cName="comment-img" />
              )}
              <p>{formatTimeAgo(comment.TimeStamp)}</p>
              <Reactions data={comment.Reactions} />
            </div>
          )
        })}
        {showReportModel.open && (
          <AddReport
            objectId={showReportModel.id}
            objectType={'post_comments'}
            onCancel={() => setShowReportModal(false, null)}
          />
        )}
      </div>
    </>
  )
}

export default Comments
