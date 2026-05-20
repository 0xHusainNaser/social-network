import React, { useState } from "react";
import { API } from "../api/general";

import likeFillIcon from "../assets/icons/like-fill.svg";
import likeOutlineIcon from "../assets/icons/like-outline.svg";

import dislikeFillIcon from "../assets/icons/dislike-fill.svg";
import dislikeOutlineIcon from "../assets/icons/dislike-outline.svg";

const Reactions = ({ data = {} }) => {
  const [reactions, setReactions] = useState(data);
  const addReaction = async (data) => {
    const res = await API("/reactions", "POST", data);

    setReactions(
      (
        await API("/reactions", "PUT", {
          postId: data.postId || 0,
          commentId: data.commentId || 0,
        })
      ).Reactions,
    );
  };

  return (
    <div className="reactions" onClick={(e) => e.stopPropagation()}>
      <button className="reaction-btn"
        onClick={() =>
          addReaction({
            postId: data.PostID || 0,
            commentId: data.CommentID || 0,
            reaction: "like",
          })
        }
      >
        <img src={likeOutlineIcon} alt="" className="reaction-img"/>{reactions.Likes}
      </button>
      <button className="reaction-btn"
        onClick={() =>
          addReaction({
            postId: data.PostID || 0,
            commentId: data.CommentID || 0,
            reaction: "dislike",
          })
        }
      >
        <img src={dislikeOutlineIcon} alt="" className="reaction-img"/>{reactions.DisLikes}
      </button>
    </div>
  );
};

export default Reactions;
