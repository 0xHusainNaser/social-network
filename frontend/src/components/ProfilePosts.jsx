import React, { useEffect, useRef, useState } from "react";
import { API, ImageAPI } from "../api/general";
import { ImageFromBytes } from "./ImageFromBytes";
import { useNavigate } from "react-router-dom";
import { ArrowBigLeft, ArrowBigRight } from "lucide-react";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { LimitLength } from "../utils/helpers";

const postsPerBatch = 5;

const enrichPosts = async (posts) => {
  const temp = await Promise.all(
    posts.map(async (p) => {
      const img = p.HasImage
        ? await ImageAPI("/posts/images", { postId: p.ID })
        : undefined;
      return { id: p.ID, header: p.Header, body: p.Body, image: img };
    }),
  );
  return temp;
};

const loadPosts = async (userId, targetId, setter, factor) => {
  const data = (
    await API("/posts", "PUT", {
      userId,
      steps: postsPerBatch * factor,
      targetId,
    })
  ).Posts;
  console.log(data.length, userId, targetId, postsPerBatch * factor);

  if (data.length != 0) setter(await enrichPosts(data));
};

const ProfilePosts = () => {
  const [posts, setPosts] = useState([]);
  const navigate = useNavigate();
  const userId = useRef(0);
  useEffect(() => {
    const asyncEffect = async () => {
      userId.current = (await API("/profile", "PUT", {})).Profile.ID;
      loadPosts(userId.current, 0, setPosts, -1);
    };
    asyncEffect();
  }, []);

  const next = () => {
    loadPosts(userId.current, posts[0]?.id || 0, setPosts, 1);
  };
  const prev = () => {
    loadPosts(
      userId.current,
      posts[posts?.length - 1 || 0]?.id || 0,
      setPosts,
      -1,
    );
  };

  return (
    <>
      <div className="profile-posts ">
        <div
          className="profile-head"
          style={{ display: "flex", justifyContent: "space-between" }}
        >
          Posts
          <Stack direction="row" spacing={2} style={{ marginBottom: "10px" }}>
            <Button
              variant="outlined"
              color="white"
              startIcon={<ArrowBigLeft color="white" />}
              onClick={prev}
            >
              Previous
            </Button>
            <Button
              variant="outlined"
              color="white"
              endIcon={<ArrowBigRight color="white" />}
              onClick={next}
            >
              Next
            </Button>
          </Stack>
        </div>
        <hr /> <br />
        <div className="profile-post-ribbon">
          {posts.map((post) => (
            <div
              className="profile-post"
              key={post.id}
              onClick={() => navigate(`/post/${post.id}`)}
            >
              {/* <div className="profile-post-header">{post.header}</div> */}
              <div className="profile-post-body">
                {LimitLength(post.body, 50)}
              </div>
              {/* {post.image && <ImageFromBytes bytes={post.image} />} */}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default ProfilePosts;
