import React, { useState } from 'react'
import { API } from '../api/general'

import likeFillIcon from '../assets/icons/like-fill.svg'
import likeOutlineIcon from '../assets/icons/like-outline.svg'

import dislikeFillIcon from '../assets/icons/dislike-fill.svg'
import dislikeOutlineIcon from '../assets/icons/dislike-outline.svg'

import { ThumbsUp, ThumbsDown } from 'lucide-react'

const Reactions = ({ data = {}, variant = 'post' }) => {
  const [reactions, setReactions] = useState(data)
  const addReaction = async (data) => {
    const res = await API('/reactions', 'POST', data)

    setReactions(
      (
        await API('/reactions', 'PUT', {
          postId: data.postId || 0,
          commentId: data.commentId || 0
        })
      ).Reactions
    )
  }

  const liked = reactions?.Reaction === 1
  const disliked = reactions?.Reaction === 2

  return (
    <div
      className={`reactions reactions--${variant}`}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        className={`reaction-btn ${liked ? 'liked' : ''}`}
        onClick={() =>
          addReaction({
            postId: data.PostID || 0,
            commentId: data.CommentID || 0,
            reaction: 'like'
          })
        }
      >
        <ThumbsUp
          className="reaction-icon"
          color="var(--icon-stroke)"
          fill="var(--icon-fill)"
          strokeWidth="var(--icon-stroke-width)"
        />
        <span>{reactions.Likes}</span>
      </button>

      <button
        className={`reaction-btn ${disliked ? 'disliked' : ''}`}
        onClick={() =>
          addReaction({
            postId: data.PostID || 0,
            commentId: data.CommentID || 0,
            reaction: 'dislike'
          })
        }
      >
        <ThumbsDown
          className="reaction-icon"
          color="var(--icon-stroke)"
          fill="var(--icon-fill)"
          strokeWidth="var(--icon-stroke-width)"
        />
        <span>{reactions.DisLikes}</span>
      </button>
    </div>
  )
}

export default Reactions
