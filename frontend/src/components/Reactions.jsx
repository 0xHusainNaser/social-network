import React, { useState } from "react";
import { API } from "../api/general";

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
        Likes:{reactions.Likes}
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
        DisLikes:{reactions.DisLikes}
      </button>
      {/* <p>Likes:{likes}</p>
      <p>DisLikes:{dislikes}</p> */}
    </div>
  );
};

export default Reactions;
