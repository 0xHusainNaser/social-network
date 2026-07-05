import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

// FUNCTIONS
import { ImageFromBytes } from "./ImageFromBytes";
import { formatTimeAgo, enrichPosts } from "../utils/helpers";
import { API } from "../api/general";

// COMPONENTS
import ConfirmModal from "./ConfirmModal";
import Reactions from "./Reactions";
import AddReport from "./AddReport";

// CSS
import "./css/ViewPost.css";

// ICONS
import dots from "../assets/icons/dots.svg";
import defaultPfp from "../assets/images/default_pfp.jpg";
import deleteIcon from "../assets/icons/trash.svg";
import PostSkeleton from "./PostSkeleton";

import DeleteModal from "./administrator/DeleteModal";

export const ViewPost = ({ user, posts, setPosts }) => {
  const navigate = useNavigate();

  const [openMenu, setOpenMenu] = useState(null);
  const [pager, setPager] = useState({ trigger: false, steps: -2 });
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    id: null,
  });
  const [showReportModel, setShowReportModal] = useState({
    open: false,
    id: null,
  });
  const [adminModel, setAdminModal] = useState({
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
    console.log("TARGET", targetId);
    const res = await API("/posts", "PUT", { steps: pager.steps, targetId });
    const enriched = await enrichPosts(res.Posts);
    setPosts(enriched);
  };
  console.log(pager);
  console.log(posts);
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

  const handlePostClick = (postId) => {
    if (openMenu !== null) return;
    navigate(`/post/${postId}`);
  };
  const nextPage = () => {
    setPager((prev) => ({ ...prev, trigger: !prev.trigger }));
  };

  return (
    <>
      <div className="posts-containers">
        {posts.length === 0
          ? Array.from({ length: 2 }, (_, i) => <PostSkeleton key={i} />)
          : posts?.map((post) => (
              <div
                key={post.ID}
                className="post-card"
                onClick={(e) => handlePostClick(post.ID)}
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
                    <p className="post-username">
                      {post?.user?.Profile?.Username}
                    </p>
                    <p className="post-date">{formatTimeAgo(post.CreatedAt)}</p>
                  </div>
                  <div className="post-menu-wrapper">
                    <button
                      className="post-menu-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenu(openMenu === post.ID ? null : post.ID);
                      }}
                    >
                      <img src={dots} alt="Menu" />
                    </button>

                    {openMenu === post.ID && (
                      <div className="post-menu">
                        {user && post?.user?.Profile?.ID === user.ID && (
                          <button
                            className="menu-item delete"
                            onClick={(e) => {
                              showDeleteModal(post.ID);
                              setOpenMenu(null);
                              e.stopPropagation();
                            }}
                          >
                            <img
                              className="menu-img delete"
                              loading="lazy"
                              src={deleteIcon}
                              alt="Delete Post"
                            />
                            Delete
                          </button>
                        )}

                        <button
                          className="menu-item report"
                          onClick={(e) => {
                            setOpenMenu(null);
                            setShowReportModal({ open: true, id: post.ID });
                          }}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            height="24px"
                            viewBox="0 -960 960 960"
                            width="24px"
                            fill="#e3e3e3"
                          >
                            <path d="M280-80q-33 0-56.5-23.5T200-160v-640q0-33 23.5-56.5T280-880h247q16 0 30.5 6t25.5 17l154 154q11 11 17 25.5t6 30.5v487q0 33-23.5 56.5T680-80H280Zm160-720H280v640h400v-400H560q-50 0-85-35t-35-85v-120Zm80 0v120q0 17 11.5 28.5T560-640h120v-7L527-800h-7ZM400-200q-17 0-28.5-11.5T360-240q0-17 11.5-28.5T400-280h80q17 0 28.5 11.5T520-240q0 17-11.5 28.5T480-200h-80Zm0-160q-17 0-28.5-11.5T360-400q0-17 11.5-28.5T400-440h160q17 0 28.5 11.5T600-400q0 17-11.5 28.5T560-360H400Z" />
                          </svg>
                          Report
                        </button>
                        {user.Role !== "user" && (
                          <button
                            onClick={() =>
                              setAdminModal({ open: true, id: post.ID })
                            }
                          >
                            Admin Delete
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
                <pre className="post-body">{post.Body}</pre>
                {post.image && <ImageFromBytes bytes={post.image} />}
                <Reactions data={post.Reactions} />
              </div>
            ))}
        <button onClick={nextPage}>NEXT</button>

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
        {adminModel.open && (
          <DeleteModal
            open={adminModel.open}
            setter={setPosts}
            allObjs = {posts}
            onCancel={() => setAdminModal({ open: false, id: null })}
            objType={"posts"}
            objId={adminModel.id}
          />
        )}
      </div>
    </>
  );
};
