import React, { useState } from "react";
import { API } from "../api/general";
import likeIcon from "../assets/icons/like.png";
import disLikeIcon from "../assets/icons/dislike.png";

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
      <button
        onClick={() =>
          addReaction({
            postId: data.PostID || 0,
            commentId: data.CommentID || 0,
            reaction: "like",
          })
        }
      >
        <img src={likeIcon} alt="" />{reactions.Likes}
      </button>
      <button
        onClick={() =>
          addReaction({
            postId: data.PostID || 0,
            commentId: data.CommentID || 0,
            reaction: "dislike",
          })
        }
      >
        <img src={disLikeIcon} alt="" />{reactions.DisLikes}
      </button>
      {/* <p>Likes:{likes}</p>
      <p>DisLikes:{dislikes}</p> */}
    </div>
  );
};

export default Reactions;
