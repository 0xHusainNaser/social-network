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


import Loading from "../components/Loading";
const commentsPerBatch = 5

// bro this is so bad, just return the comments. see enrichCommentsBetter
const enrichComments = async (comments, setComments) => {
  if (!comments) return
  const m = await Promise.all(
    comments.map(async (comment) => await enrichComment(comment))
  )
  setComments(m)
}

const enrichCommentsBetter = async (comments) => {
  if (!comments) return
  const m = await Promise.all(
    comments.map(async (comment) => await enrichComment(comment))
  )
  return m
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
  reportedComment = null,
  user,
  posterId

}) => {
  if (!postId) return
  // const [comments, setComments] = useState([]);
  const navigate = useNavigate()
  const [showReportModel, setShowReportModal] = useState({
    open: false,
    id: null
  })
  const [loading, setLoading] = useState(false)
  const loadingRef = useRef(loading)
  const listening = useRef(false);
  const comBoxRef = useRef(null)
  const commentsRef = useRef(comments)
  useEffect(() => {
    commentsRef.current = comments
  }, [comments])
  useEffect(() => {
    loadingRef.current = loading
  }, [loading])
  useEffect(() => {
    const asyncEffect = async () => {
      setLoading(true)
      const data = (await API('/comments', 'PUT', { postId, steps: -commentsPerBatch })).Comments
      setComments(data)
      const info = await userInfo(data, setComments)
      await enrichComments(info, setComments)
      setLoading(false)
    }
    asyncEffect()
  }, [])
  
  const asyncMessageFetch = async () => {
    if (!commentsRef.current || commentsRef.current?.length == 0 || loadingRef.current) return;
      setLoading(true)
	    const targetId = commentsRef.current[commentsRef.current.length-1].ID
	    const data = (await API('/comments', 'PUT', { postId, steps: -commentsPerBatch, targetId })).Comments
      if (data.length != 0) {
        const info = await userInfo(data)
        const enriched = await enrichCommentsBetter(info)
        setComments(prev => [...prev, ...enriched])
      }
	    setLoading(false)
	    return targetId
	  };
  const scrollHandler = (e) => {
    if (e.target.scrollTop + e.target.clientHeight >= e.target.scrollHeight-1) {
      asyncMessageFetch()
    }
  };
  console.log("COMMENTS:", comments);
  
  useEffect(() => {
    if (listening.current || !comBoxRef.current) return;
    comBoxRef.current?.addEventListener("scroll", scrollHandler);
    listening.current = true;
    return () => {
      comBoxRef.current?.removeEventListener("scroll", scrollHandler);
      listening.current = false;
    }
  }, [listening.current, comBoxRef.current]);


  const  [deleteComment, setDeleteComment] = useState({
  open: false,
  id: null
})
useEffect(() => {
  if (!deleteComment.open) return
  const asyncEffect = async () => {
    try {
      const res = await API('/comments', 'DELETE', { commentId: deleteComment.id })
      setComments(comments.filter((comment) => comment.ID !== deleteComment.id))
      console.log(res)
    } catch (error) {
      console.error(error)
    }
  }
  asyncEffect()
}, [deleteComment])


  return (
    <>
      <div className="post-comments" ref={comBoxRef} >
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
            { (user?.ID === posterId || user?.ID === comment.UserID) && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setDeleteComment({ open: true, id: comment.ID })
                }}
              >
                Delete
              </button>
        )}
        
              {comment?.user?.hasAvatar && (
                <ImageFromBytes
                  bytes={comment.user.avatar}
                  cName="main-pfp comment-pfp"
                />
              )}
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
        {loading && <Loading />}
      </div>
    </>
  )
}

export default Comments
