import { useContext, useEffect, useState } from "react";
import { ImageFromBytes } from "./ImageFromBytes";
import { formatTimeAgo, enrichPosts, scrollTop } from "../utils/helpers";
import defaultPfp from "../assets/images/default_pfp.jpg";
import deleteIcon from "../assets/icons/trash.svg";
import "./css/ViewPost.css";
import ConfirmModal from "./ConfirmModal";
import { API } from "../api/general";
import Reactions from "./Reactions";
import { Navigate, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import AddReport from "./AddReport";
import { GlobalContext } from "./GlobalContext";
import LoadingCircle from "./LoadingCircle";

const postsPerPage = 5;

//MAX BODY IS 250 char

export const ViewPost = ({ user, posts, setPosts }) => {
  const [loadingPosts, setLoadingPosts] = useState(true);
  const navigate = useNavigate();
  const { postId } = useContext(GlobalContext);
  const [pager, setPager] = useState({
    trigger: false,
    steps: -1 * postsPerPage,
  });
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    id: null,
  });
  const [showReportModel, setShowReportModal] = useState({
    open: false,
    id: null,
  });

  useEffect(() => {
    fetchPosts();
  }, [pager.trigger]);
  const fetchPosts = async () => {
    let targetId = 0;
    if (posts.length != 0)
      targetId = pager.steps < 0 ? posts[posts.length - 1].ID : posts[0].ID;
    if (postId.current != 0) {
      targetId = postId.current + 1;
      pager.steps = -1 * postsPerPage;
    }
    const res = await API("/posts", "PUT", { steps: pager.steps, targetId });
    const enriched = await enrichPosts(res.Posts);
    if (enriched.length != 0) {
      setPosts(enriched);
      scrollTop("posts-container");
    }
    setLoadingPosts(false);
    postId.current = 0;
  };
  const deletePost = async (postId) => {
    try {
      const res = await API("/posts", "DELETE", { postId });
      setPosts(posts.filter((post) => post.ID !== postId));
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
  const nextPage = () => {
    setLoadingPosts(true);
    setPager({ steps: -1 * postsPerPage, trigger: !pager.trigger });
  };
  const prevPage = () => {
    setLoadingPosts(true);
    setPager({ steps: postsPerPage, trigger: !pager.trigger });
  };
  // if (!user) return;
  // console.log("user:", user);
  // console.log(posts);

  return (
    <>
      <div className="posts-containers" id="posts-container">
        {posts?.map((post) => (
          <div
            key={post.ID}
            className="post-card"
            onClick={() => navigate(`/post/${post.ID}`)}
          >
            <div className="post-userInfo">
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
            <p className="post-body">{post.Body}</p>
            {post.image && <ImageFromBytes bytes={post.image} />}
            <Reactions data={post.Reactions} />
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
      <div>
        <button onClick={prevPage}>PREV</button>
        <button onClick={nextPage}>NEXT</button>
      </div>
      <LoadingCircle trigger={loadingPosts} />
    </>
  );
};
