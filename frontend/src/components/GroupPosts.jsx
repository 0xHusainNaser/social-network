import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { API } from "../api/general";
import { Link, useNavigate } from "react-router-dom";
import { ImageFromBytes } from "./ImageFromBytes";
import { enrichPosts, formatTimeAgo } from "../utils/helpers";
import defaultPfp from "../assets/images/default_pfp.jpg";
import dots from "../assets/icons/dots.svg";
import ConfirmModal from "./ConfirmModal";
import AddReport from "./AddReport";
import Reactions from "./Reactions";
import { CreatePost } from "./CreatePost";
import { Flag, ShieldX, Trash, MoveRight } from "lucide-react";
import "./css/GroupPosts.css";
import "./css/ViewPost.css";

const GroupPosts = ({ groupId, user, groupMember }) => {
  const [posts, setPosts] = useState([]);
  const [openMenu, setOpenMenu] = useState(null);
  const [menuPosition, setMenuPosition] = useState(null);
  const activeMenuButtonRef = useRef(null);
  const menuRef = useRef(null);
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
  const canModerateGroupPosts =
    groupMember?.role === "owner" || groupMember?.role === "admin";
  const activePost = posts.find((post) => post.ID === openMenu);

  const closeMenu = useCallback(() => {
    setOpenMenu(null);
    setMenuPosition(null);
    activeMenuButtonRef.current = null;
  }, []);

  const updateMenuPosition = useCallback(() => {
    const button = activeMenuButtonRef.current;
    if (!button) return;

    const buttonRect = button.getBoundingClientRect();
    const menuRect = menuRef.current?.getBoundingClientRect();
    const menuWidth = menuRect?.width || 210;
    const menuHeight = menuRect?.height || 0;
    const gap = 6;
    const viewportPadding = 8;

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
    if (openMenu === null) return;

    updateMenuPosition();
    const frame = requestAnimationFrame(updateMenuPosition);

    return () => cancelAnimationFrame(frame);
  }, [openMenu, updateMenuPosition]);

  useEffect(() => {
    if (openMenu === null) return;

    const handlePointerDown = (event) => {
      const target = event.target;

      if (
        menuRef.current?.contains(target) ||
        activeMenuButtonRef.current?.contains(target)
      ) {
        return;
      }

      closeMenu();
    };

    document.addEventListener("pointerdown", handlePointerDown, true);
    window.addEventListener("resize", updateMenuPosition);
    window.addEventListener("scroll", updateMenuPosition, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      window.removeEventListener("resize", updateMenuPosition);
      window.removeEventListener("scroll", updateMenuPosition, true);
    };
  }, [closeMenu, openMenu, updateMenuPosition]);

  return (
    <>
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
              onClick={() => {
                if (openMenu !== null) return;
                navigate(`/post/${post.ID}`);
              }}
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
                <div className="group-post-middle">
                  <p className="group-post-username">
                    @{post?.user?.Profile?.Username}
                  </p>
                  <p className="group-post-date">
                    {" "}
                    • {formatTimeAgo(post.CreatedAt)}
                  </p>
                </div>
                <div className="post-menu-wrapper">
                  <button
                    className="post-menu-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (openMenu === post.ID) {
                        closeMenu();
                        return;
                      }

                      activeMenuButtonRef.current = e.currentTarget;
                      setOpenMenu(post.ID);
                    }}
                  >
                    <img src={dots} alt="Menu" />
                  </button>
                </div>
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
        <button className="pagerBtn-group" onClick={nextPage}>
          <MoveRight />
        </button>
      </div>
      {activePost &&
        menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            className="post-menu post-menu-portal"
            style={{
              left: `${menuPosition.left}px`,
              top: `${menuPosition.top}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {user && activePost?.user?.Profile?.ID === user.ID && (
              <button
                className="menu-item delete"
                onClick={(e) => {
                  e.stopPropagation();
                  showDeleteModal(activePost.ID);
                  closeMenu();
                }}
              >
                <Trash className="menu-img delete" color="#EF4444" />
                Delete
              </button>
            )}
            {user && canModerateGroupPosts && (
              <button
                className="menu-item delete"
                onClick={(e) => {
                  e.stopPropagation();
                  showDeleteModal(activePost.ID);
                  closeMenu();
                }}
              >
                <ShieldX className="menu-img delete" color="#EF4444" />
                Remove Post
              </button>
            )}

            <button
              className="menu-item report"
              onClick={(e) => {
                e.stopPropagation();
                closeMenu();
                setShowReportModal({ open: true, id: activePost.ID });
              }}
            >
              <Flag className="menu-img report" />
              Report
            </button>
          </div>,
          document.body,
        )}
    </>
  );
};

export default GroupPosts;
