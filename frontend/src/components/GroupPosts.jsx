import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { Link, useNavigate } from "react-router-dom";
import { ImageFromBytes } from "./ImageFromBytes";
import { enrichPosts, formatTimeAgo } from "../utils/helpers";
import defaultPfp from "../assets/images/default_pfp.jpg";
import deleteIcon from "../assets/icons/trash.svg";
import ConfirmModal from "./ConfirmModal";
import AddReport from "./AddReport";
import Reactions from "./Reactions";
import { CreatePost } from "./CreatePost";

const GroupPosts = ({ groupId }) => {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [pager, setPager] = useState({ trigger: false, steps: -2 });
  const navigate = useNavigate();
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    id: null,
  });
  const [showReportModel, setShowReportModal] = useState({
    open: false,
    id: null,
  });
  const deletePost = async (postId) => {
    try {
      const res = await API("/posts", "DELETE", { postId });
      setPosts(posts.filter((post) => post.ID !== postId));
      console.log(res);
    } catch (error) {
      console.error(error);
    }
  };
  const showDeleteModal = async (postId) => {
    setDeleteModal({
      open: true,
      id: postId,
    });
  };
  const hideDeleteModal = () => {
    setDeleteModal({
      open: false,
      id: null,
    });
  };

  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/profile")).Profile;
      setUser(data);
    };
    asyncEffect();
  }, []);

  useEffect(() => {
    const asyncEffect = async () => {
      let targetId = 0;
      if (posts.length != 0)
        targetId = pager.steps < 0 ? posts[posts.length - 1].ID : posts[0].ID;

      const data = (
        await API("/posts", "PUT", { groupId, targetId, steps: pager.steps })
      ).Posts;
      const enriched = await enrichPosts(data);
      setPosts(enriched);
    };
    asyncEffect();
  }, [pager.trigger]);
  const nextPage = () =>
    setPager((prev) => ({ ...prev, trigger: !prev.trigger }));
  console.log("Posts:", posts);

  return (
    <div className="group-post">
      <div className="group-create-post">
        {user && (
          <CreatePost
            user={user}
            posts={posts}
            setPosts={setPosts}
            groupId={groupId}
            location={"group"}
          />
        )}
      </div>
      <div className="group-posts-containers">
        {posts?.map((post) => (
          <div
            key={post.ID}
            className="group-post-card"
            onClick={() => navigate(`/post/${post.ID}`)}
          >
            <div className="group-post-userInfo">
              <Link to={`/profile/${post.UserID}`}>
                {post.userImage ? (
                  <ImageFromBytes bytes={post.userImage} cName="main-pfp" />
                ) : (
                  <img
                    onClick={(e) => e.stopPropagation()}
                    loading="lazy"
                    src={defaultPfp}
                    alt="Default Avatar"
                    className="main-pfp"
                  />
                )}
              </Link>
              <div className="post-middle">
                <p className="post-username">{post?.user?.Profile?.Username}</p>
                <p className="post-date">{formatTimeAgo(post.CreatedAt)}</p>
              </div>
              {user && post?.user?.Profile?.ID === user.ID && (
                <>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      showDeleteModal(post.ID);
                    }}
                  >
                    <img loading="lazy" src={deleteIcon} alt="Delete Post" />
                  </button>
                </>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowReportModal({ open: true, id: post.ID });
                }}
              >
                Report
              </button>
            </div>
            <div className="group-post-body">
              <p>{post.Body}</p>
              {post.image && <ImageFromBytes bytes={post.image} />}
              <Reactions data={post.Reactions} />
            </div>
          </div>
        ))}
        {deleteModal.open && (
          <ConfirmModal
            open={deleteModal.open}
            title="Delete Post"
            message="Are you sure you want to delete this post?"
            onConfirm={() => {
              deletePost(deleteModal.id);
              hideDeleteModal();
            }}
            onCancel={hideDeleteModal}
          />
        )}
        {showReportModel.open && (
          <AddReport
            objectId={showReportModel.id}
            objectType={"posts"}
            onCancel={() => setShowReportModal(false, null)}
          />
        )}
      </div>
      <button onClick={nextPage}>Next</button>
    </div>
  );
};

export default GroupPosts;
