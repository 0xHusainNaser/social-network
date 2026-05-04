import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import defaultPfp from "../assets/images/default_pfp.jpg";
import deleteIcon from "../assets/icons/trash.svg";
import { enrichPosts, formatTimeAgo } from "../utils/helpers";
import { API } from "../api/general";
import { ImageFromBytes } from "../components/ImageFromBytes";
import Comments from "../components/Comments";
import Reactions from "../components/Reactions";

const Post = () => {
  const id = Number(useParams().id) || useNavigate()("/error");
  const [post, setPost] = useState({});

  useEffect(() => {
    fetchPost();
  }, []);
  const fetchPost = async () => {
    const res = await API("/posts", "PUT", { postId: id });

    const enriched = await enrichPosts([res.Posts]);

    setPost(enriched[0]);
  };
  return (
    <div>
      <div key={post.ID} className="post-card">
        <div className="post-userInfo">
          {post.userImage ? (
            <ImageFromBytes bytes={post.userImage} className="main-pfp" />
          ) : (
            <img
              loading="lazy"
              src={defaultPfp}
              alt="Default Avatar"
              className="main-pfp"
            />
          )}
          <div className="post-middle">
            <p className="post-username">{post?.user?.Profile?.Username}</p>
            <p className="post-date">{formatTimeAgo(post.CreatedAt)}</p>
          </div>
        </div>
        <p className="post-body">{post.Body}</p>
        {post.image && (
          <ImageFromBytes bytes={post.image} className="main-pfp" />
        )}
        <Reactions data={post.Reactions}/>
        <Comments data={post.Comment || []} />
      </div>
    </div>
  );
};

export default Post;
