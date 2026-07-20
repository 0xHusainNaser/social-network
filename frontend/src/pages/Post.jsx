import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import defaultPfp from "../assets/images/default_pfp.jpg";
import dots from "../assets/icons/dots.svg";
import { enrichPosts, formatTimeAgo } from "../utils/helpers";
import { API } from "../api/general";
import { ImageFromBytes } from "../components/ImageFromBytes";
import Comments from "../components/Comments";
import Reactions from "../components/Reactions";
import AddComments from "../components/AddComments";
import "./css/post.css";
import AddReport from "../components/AddReport";
import { Trash, Flag, X } from "lucide-react";
import DeleteModal from "../components/administrator/DeleteModal";
import ConfirmModal from "../components/ConfirmModal";
import RenderMentions from "../components/RenderMentions";
const Post = ({ user }) => {
  const navigate = useNavigate();
  const id = Number(useParams().id);
  const [post, setPost] = useState({});
  const [openMenu, setOpenMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState(null);
  const menuButtonRef = useRef(null);
  const menuRef = useRef(null);

  const [comments, setComments] = useState([]);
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
  const isAdmin = location.state?.admin;
  const reportId = location.state?.reportId;
  const isFromAdminReport = Boolean(isAdmin && reportId);
  console.log(location.state);

  useEffect(() => {
    if (!id) navigate("/error", { replace: true });
  }, [id, navigate]);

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
      // console.log(res)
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
  // console.log(isFromAdminReport);

  const fetchPost = useCallback(async () => {
    const res = await API(
      isFromAdminReport ? "/admin/posts" : "/posts",
      "PUT",
      { postId: id, ...(isFromAdminReport && { reportId }) },
    );
    // console.log("test:",res);
    let enriched = null;
    let data = null;
    if (!isFromAdminReport) {
      enriched = await enrichPosts([res.Posts]);
    } else {
      data = (
        await API("/admin/users", "PUT", {
          userId: res["Admin-Posts"].UserID,
        })
      )["Admin-Users"];
      console.log("ok:", data);
    }

    setPost(
      isFromAdminReport
        ? {
            ...res["Admin-Posts"],
            user: { Profile: { Username: data.Username } },
          }
        : enriched[0],
    );
  }, [id, isFromAdminReport, reportId]);

  useEffect(() => {
    if (id) fetchPost();
  }, [fetchPost, id]);
  const closeMenu = useCallback(() => {
    setOpenMenu(false);
    setMenuPosition(null);
  }, []);

  const updateMenuPosition = useCallback(() => {
    const buttonRect = menuButtonRef.current?.getBoundingClientRect();
    if (!buttonRect) return;

    const menuRect = menuRef.current?.getBoundingClientRect();
    const menuWidth = menuRect?.width || 210;
    const menuHeight = menuRect?.height || 0;
    const viewportPadding = 8;
    const gap = 6;
    const maxLeft = Math.max(
      viewportPadding,
      window.innerWidth - menuWidth - viewportPadding,
    );
    const left = Math.max(
      viewportPadding,
      Math.min(maxLeft, buttonRect.right - menuWidth),
    );
    const preferredTop = buttonRect.bottom + gap;
    const top =
      menuHeight &&
      preferredTop + menuHeight > window.innerHeight - viewportPadding
        ? Math.max(viewportPadding, buttonRect.top - menuHeight - gap)
        : preferredTop;

    setMenuPosition({ left, top });
  }, []);

  useLayoutEffect(() => {
    if (!openMenu) return;
    updateMenuPosition();
    const frame = requestAnimationFrame(updateMenuPosition);
    return () => cancelAnimationFrame(frame);
  }, [openMenu, updateMenuPosition]);

  useEffect(() => {
    if (!openMenu) return;

    const handlePointerDown = (event) => {
      if (
        menuRef.current?.contains(event.target) ||
        menuButtonRef.current?.contains(event.target)
      ) {
        return;
      }
      closeMenu();
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") closeMenu();
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [closeMenu, openMenu, updateMenuPosition]);

  const isPostOwner = Boolean(user && post?.UserID === user.ID);
  const canAdminDelete = user?.Role === "owner" || user?.Role === "admin";

  console.log(isAdmin);
  console.log("t:", post);

  return (
    <main className="post-page-container">
      <article key={post.ID} className="post-page">
        <header className="post-page__header">
          <button
            type="button"
            className="post-page__close"
            aria-label="Close post"
            onClick={() => navigate("/")}
          >
            <X size={20} aria-hidden="true" />
          </button>
          <h1 className="post-page__title"></h1>
          <div className="post-page__menu-wrapper post-menu-wrapper">
            <button
              ref={menuButtonRef}
              type="button"
              className="post-menu-btn"
              aria-label="Post actions"
              aria-haspopup="menu"
              aria-expanded={openMenu}
              onClick={(event) => {
                event.stopPropagation();
                if (openMenu) {
                  closeMenu();
                  return;
                }
                setOpenMenu(true);
              }}
            >
              <img src={dots} alt="" aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="post-page__content">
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
                <p className="post-username">
                  @{post?.user?.Profile?.Username}
                </p>
                <p className="post-date"> • {formatTimeAgo(post.CreatedAt)}</p>
              </div>
            </div>
          </div>

          <pre className="post-body">
            {<RenderMentions text={post.Body} users={users} />}
          </pre>
          {post.image && (
            <div className="full-post-image-wrapper">
              <ImageFromBytes bytes={post.image} cName="full-post-image" />
            </div>
          )}
          <div className="post-reactions">
            <Reactions data={post.Reactions} />
          </div>
        </div>
        {(location.state?.commentId || !isAdmin) && (
          <section className="comment-section" aria-label="Post comments">
            <h2 className="comment-section__title">Comments</h2>
            <AddComments
              postId={post?.ID}
              comments={comments}
              setComments={setComments}
            />
            <Comments
              user={user}
              posterId={post?.UserID}
              postId={post?.ID}
              comments={comments}
              setComments={setComments}
              reportedComment={reportedComment}
              reportId={isFromAdminReport ? reportId : undefined}
            />
          </section>
        )}
      </article>

      {openMenu &&
        menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            className="post-menu post-menu-portal"
            role="menu"
            style={{
              left: `${menuPosition.left}px`,
              top: `${menuPosition.top}px`,
            }}
            onClick={(event) => event.stopPropagation()}
          >
            {isPostOwner && (
              <button
                type="button"
                role="menuitem"
                className="menu-item delete"
                onClick={(event) => {
                  event.stopPropagation();
                  showDeleteModal(post.ID);
                  closeMenu();
                }}
              >
                <Trash className="menu-img delete" color="#EF4444" />
                Delete
              </button>
            )}
            <button
              type="button"
              role="menuitem"
              className="menu-item report"
              onClick={(event) => {
                event.stopPropagation();
                closeMenu();
                setShowReportModal({ open: true, id: post.ID });
              }}
            >
              <Flag className="menu-img report" />
              Report
            </button>
            {canAdminDelete && (
              <button
                type="button"
                role="menuitem"
                className="menu-item admin-delete"
                onClick={(event) => {
                  event.stopPropagation();
                  setAdminModal({ open: true, id: post.ID });
                  closeMenu();
                }}
              >
                <Trash className="menu-img delete" color="#870000" />
                Admin Delete
              </button>
            )}
          </div>,
          document.body,
        )}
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
          onCancel={() => setAdminModal({ open: false, id: null })}
          objType={"posts"}
          objId={adminModel.id}
          location="post"
        />
      )}
    </main>
  );
};

export default Post;
