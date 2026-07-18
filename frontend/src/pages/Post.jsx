import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import defaultPfp from "../assets/images/default_pfp.jpg";
import deleteIcon from "../assets/icons/trash.svg";
import { enrichPosts, formatTimeAgo } from "../utils/helpers";
import { API } from "../api/general";
import { ImageFromBytes } from "../components/ImageFromBytes";
import Comments from "../components/Comments";
import Reactions from "../components/Reactions";
import commentIcon from "../assets/icons/comment.svg";
import AddComments from "../components/AddComments";
import "./css/post.css";
import AddReport from "../components/AddReport";
import { Trash, Flag, X } from "lucide-react";
import DeleteModal from "../components/administrator/DeleteModal";
import ConfirmModal from "../components/ConfirmModal";
import RenderMentions from "../components/RenderMentions";
const Post = ({ user }) => {
  const id = Number(useParams().id) || useNavigate()("/error");
  const [post, setPost] = useState({});
  const [openMenu, setOpenMenu] = useState(null);

  const [comments, setComments] = useState([]);
  const navigate = useNavigate();
  const [showReportModel, setShowReportModal] = useState({
    open: false,
    id: null,
  });
  const [adminModel, setAdminModal] = useState({
    open: false,
    id: null,
  });
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    id: null,
  });

  const [users, setUsers] = useState({});

  const location = useLocation();
  const reportedComment = location.state?.commentId;

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const res = await API("/users");
        setUsers(res.Users || {});
      } catch (error) {
        console.error(error);
      }
    };

    loadUsers();
  }, []);

  const deletePost = async (postId) => {
    try {
      const res = await API("/posts", "DELETE", { postId });
      // setPosts(posts.filter((post) => post.ID !== postId));
      navigate("/");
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
    fetchPost();
  }, []);
  const fetchPost = async () => {
    const res = await API("/posts", "PUT", { postId: id });

    const enriched = await enrichPosts([res.Posts]);

    setPost(enriched[0]);
  };
  console.log(post.ID);

  return (
    <div className=" post-page-container">
      <X
      title="back home"
        style={{
          position: "absolute",
          top: "45%",
          left: "-100px",
          backgroundColor: "red",
          borderRadius: "50%",
          padding: "4px",
          cursor: "pointer",
        }}
        onClick={()=>{navigate("/")}}
      />
      <div key={post.ID} className="post-page">
        <div>
          <div className="post-userInfo">
            <div className="user-details">
              <Link to={`/profile/${post.UserID}`}>
                {post.userImage ? (
                  <ImageFromBytes bytes={post.userImage} cName="main-pfp" />
                ) : (
                  <img
                    loading="lazy"
                    src={defaultPfp}
                    alt="Default Avatar"
                    className="main-pfp"
                  />
                )}
              </Link>
              <div className="post-middle">
                <p className="post-username">@{post?.user?.Profile?.Username}</p>
                <p className="post-date">{formatTimeAgo(post.CreatedAt)}</p>
              </div>
            </div>

            <div className="post-buttons">
              <button
                className="menu-item report"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowReportModal({ open: true, id: post.ID });
                }}
              >
                <Flag className="menu-img report" />
                Report
              </button>
              {user?.Id !== "user" && (
                <button
                  className="menu-item admin-delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAdminModal({ open: true, id: post.ID });
                  }}
                >
                  <Trash className="menu-img admin-delete" color="#870000" />
                  Admin Delete
                </button>
              )}
              {user && post?.UserID === user.ID && (
                <button
                  className="menu-item delete"
                  onClick={(e) => {
                    e.stopPropagation();
                    showDeleteModal(post.ID);

                    // closeMenu();
                  }}
                >
                  <Trash className="menu-img delete" color="#EF4444" />
                  Delete
                </button>
              )}
            </div>
          </div>

          <pre className="post-body">{<RenderMentions text={post.Body} users={users} />}</pre>
          {post.image && (
            <ImageFromBytes bytes={post.image} cName="full-post-image" />
          )}
        </div>
        <div className="post-reactions">
          <Reactions data={post.Reactions} />
        </div>
      </div>
      <div className="comment-section">
        <Comments
          user={user}
          posterId={post?.UserID}
          postId={post?.ID}
          comments={comments}
          setComments={setComments}
          reportedComment={reportedComment}
        />
        <AddComments
          postId={post?.ID}
          comments={comments}
          setComments={setComments}
        />
      </div>
      {showReportModel.open && (
        <AddReport
          objectId={showReportModel.id}
          objectType="posts"
          onCancel={() => setShowReportModal({ open: false, id: null })}
        />
      )}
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
      {adminModel.open && (
        <DeleteModal
          open={adminModel.open}
          // setter={setPost}
          // allObjs={posts}
          onCancel={() => setAdminModal({ open: false, id: null })}
          objType={"posts"}
          objId={adminModel.id}
          location="post"
        />
      )}
    </div>
  );
};

export default Post;
