import React, { useEffect, useState } from "react";
import { API, ImageAPI } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";
import { useNavigate } from "react-router-dom";

const ProfilePosts = () => {
  const [posts, setPosts] = useState([]);
  const navigate = useNavigate();
  useEffect(() => {
    const asyncEffect = async () => {
      const id = (await API("/profile", "PUT", {})).Profile.ID;
      const data = (await API("/posts", "PUT", { userId: id })).Posts;
      const temp = await Promise.all(
        data.map(async (p) => {
          const img = p.HasImage
            ? await ImageAPI("/posts/images", { postId: p.ID })
            : undefined;
          // console.log("img:",img);

          return { id: p.ID, header: p.Header, body: p.Body, image: img };
        }),
      );
      setPosts(temp);
    };
    asyncEffect();
  }, []);

  return (
    <>
      <div className="profile-posts blue-box">
        <div className="profile-head">posts:{posts.length}</div>
        <div className="profile-post-ribbon">
          {posts.map((post) => (
            <div
              className="profile-post"
              key={post.id}
              onClick={() => navigate(`/post/${post.id}`)}
            >
              {/* <div className="profile-post-header">{post.header}</div> */}
              <div className="profile-post-body">{post.body}</div>
              {/* {post.image && <ImageFromBytes bytes={post.image} />} */}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default ProfilePosts;
