import React, { useEffect, useState } from "react";
import { formatTimeAgo } from "../utils/helpers";
import { API } from "../api/general";
import Reactions from "./Reactions";

const Comments = ({ data }) => {
  const [comments, setComments] = useState([]);

  useEffect(() => {
    const asyncEffect = async () => {
      const temp = await Promise.all(
        data.map(async (comment) => {
          const username = (
            await API("/profile", "PUT", { userId: comment.UserID })
          ).Profile.Username;
          return { ...comment, username };
        }),
      );
      setComments(temp);
    };
    asyncEffect();
  }, []);

  return (
    <>
      <div className="post-comments">
        {comments.map((comment) => {
          return (
            <div key={comment.ID} style={{ border: "solid 1px red" }}>
              <p>Username:{comment.username}</p>
              <p>Body:{comment.Body}</p>
              <p>{formatTimeAgo(comment.TimeStamp)}</p>
              <Reactions data={comment.Reactions} />
            </div>
          );
        })}
      </div>
    </>
  );
};

export default Comments;
