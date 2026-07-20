import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import "./css/Comment.css";

import {
  enrichComment,
  formatTimeAgo,
  getUserAndAvatar,
} from "../utils/helpers";

import { API } from "../api/general";
import Reactions from "./Reactions";
import { ImageFromBytes } from "./ImageFromBytes";
import { Link } from "react-router-dom";
import defaultPfp from "../assets/images/default_pfp.jpg";
import AddReport from "./AddReport";
import ConfirmModal from "./ConfirmModal";

import dots from "../assets/icons/dots.svg";
import { Trash, Flag } from "lucide-react";
import DeleteModal from "./administrator/DeleteModal";
import Loading from "../components/Loading";
const commentsPerBatch = 5;

// bro this is so bad, just return the comments. see enrichCommentsBetter
const enrichComments = async (comments, setComments) => {
  if (!comments) return;

  const enriched = await Promise.all(
    comments.map(async (comment) => await enrichComment(comment)),
  );

  setComments(enriched);
};

const enrichCommentsBetter = async (comments) => {
  if (!comments) return;
  const m = await Promise.all(
    comments.map(async (comment) => await enrichComment(comment)),
  );
  return m;
};

export const userInfo = async (comments) => {
  if (!comments) return [];

  const temp = await Promise.all(
    comments.map(async (comment) => {
      const info = await getUserAndAvatar(comment.UserID);

      return {
        ...comment,
        user: {
          username: info.Username,
          avatar: info.avatar,
          hasAvatar: info.HasAvatar,
        },
      };
    }),
  );

  return temp;
};

const Comments = ({
  postId,
  comments = [],
  setComments,
  reportedComment = null,
  user,
  posterId,
  reportId,
}) => {
  if (!postId) return;
  const [openMenu, setOpenMenu] = useState(null);
  const [menuPosition, setMenuPosition] = useState(null);

  const activeMenuButtonRef = useRef(null);
  const menuRef = useRef(null);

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

  const [loading, setLoading] = useState(false);
  const loadingRef = useRef(loading);
  const listening = useRef(false);
  const comBoxRef = useRef(null);
  const commentsRef = useRef(comments);
  useEffect(() => {
    commentsRef.current = comments;
  }, [comments]);
  useEffect(() => {
    loadingRef.current = loading;
  }, [loading]);
  useEffect(() => {
    const asyncEffect = async () => {
      setLoading(true);
      try {
        let data;
        if (reportedComment) {
          const res = await API("/admin/comments", "PUT", {
            commentId: reportedComment,
            ...(reportId && { reportId }),
          });
          data = [res["Admin-Comments"]];
        } else {
          data = (
            await API("/comments", "PUT", {
              postId,
              steps: -commentsPerBatch,
            })
          ).Comments;
        }

        setComments(data);
        const info = await userInfo(data, setComments);
        await enrichComments(info, setComments);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };
    asyncEffect();
  }, []);

  const asyncMessageFetch = async () => {
    if (reportedComment) return;
    if (
      !commentsRef.current ||
      commentsRef.current?.length == 0 ||
      loadingRef.current
    )
      return;
    setLoading(true);
    const targetId = commentsRef.current[commentsRef.current.length - 1].ID;
    const data = (
      await API("/comments", "PUT", {
        postId,
        steps: -commentsPerBatch,
        targetId,
      })
    ).Comments;
    if (data.length != 0) {
      const info = await userInfo(data);
      const enriched = await enrichCommentsBetter(info);
      setComments((prev) => [...prev, ...enriched]);
    }
    setLoading(false);
    return targetId;
  };
  const scrollHandler = (e) => {
    if (reportedComment) return;
    if (
      e.target.scrollTop + e.target.clientHeight >=
      e.target.scrollHeight - 1
    ) {
      asyncMessageFetch();
    }
  };

  useEffect(() => {
    if (listening.current || !comBoxRef.current || reportedComment) return;
    comBoxRef.current?.addEventListener("scroll", scrollHandler);
    listening.current = true;
    return () => {
      comBoxRef.current?.removeEventListener("scroll", scrollHandler);
      listening.current = false;
    };
  }, [listening.current, comBoxRef.current]);

  const [deleteComment, setDeleteComment] = useState({
    open: false,
    id: null,
  });

  const deleteComm = async (commentId) => {
    try {
      const res = await API("/comments", "DELETE", { commentId });
    } catch (error) {
      console.error(error);
    }
  };
  const showDeleteModal = (commentId) => {
    setDeleteModal({
      open: true,
      id: commentId,
    });
  };

  const hideDeleteModal = () => {
    setDeleteModal({
      open: false,
      id: null,
    });
  };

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

    const menuWidth = menuRect?.width || 180;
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

  const activeComment = comments?.find((comment) => comment.ID === openMenu);

  if (!postId) return null;

  return (
    <>
      {deleteModal.open && (
        <ConfirmModal
          open={deleteModal.open}
          title="Delete Comment"
          message="Are you sure you want to delete this comment?"
          onConfirm={() => {
            // deleteComment(deleteModal.id);
            deleteComm(deleteModal.id);
            setComments((prev) =>
              prev.filter((comment) => comment.ID !== deleteModal.id),
            );
            hideDeleteModal();
          }}
          onCancel={hideDeleteModal}
        />
      )}

      {showReportModel.open && (
        <AddReport
          objectId={showReportModel.id}
          objectType="post_comments"
          onCancel={() =>
            setShowReportModal({
              open: false,
              id: null,
            })
          }
        />
      )}
      {adminModel.open && (
        <DeleteModal
          open={adminModel.open}
          setter={setComments}
          allObjs={comments}
          onCancel={() => setAdminModal({ open: false, id: null })}
          objType={"post_comments"}
          objId={adminModel.id}
        />
      )}

      <div className="post-comments" ref={comBoxRef}>
        {!comments ||
          (comments.length === 0 && (
            <p className="no-comments">No comments yet.</p>
          ))}

        {comments?.map((comment) => (
          <div
            key={comment.ID}
            className={reportedComment === comment.ID ? "red-border" : ""}
          >
            <div className="comment-header">
              <Link
                className="comment-userInfo"
                to={`/profile/${comment.UserID}`}
              >
                {comment?.user?.hasAvatar ? (
                  <ImageFromBytes
                    bytes={comment.user.avatar}
                    cName="comment-pfp"
                  />
                ) : (
                  <img
                    loading="lazy"
                    src={defaultPfp}
                    alt="Default Avatar"
                    className="main-pfp comment-pfp"
                  />
                )}

                <p>{comment?.user?.username}</p>
              </Link>

              <button
                className="comment-menu-btn"
                onClick={(e) => {
                  e.stopPropagation();

                  if (openMenu === comment.ID) {
                    closeMenu();
                    return;
                  }

                  activeMenuButtonRef.current = e.currentTarget;
                  setOpenMenu(comment.ID);
                }}
              >
                <img src={dots} alt="Menu" />
              </button>
            </div>

            <p>{comment.Body}</p>

            {comment.image && (
              <ImageFromBytes bytes={comment.image} cName="comment-img" />
            )}

            <p>{formatTimeAgo(comment.TimeStamp)}</p>

            <Reactions data={comment.Reactions} variant="comment" />
          </div>
        ))}
      </div>

      {activeComment &&
        menuPosition &&
        createPortal(
          <div
            ref={menuRef}
            className="comment-menu comment-menu-portal"
            style={{
              left: `${menuPosition.left}px`,
              top: `${menuPosition.top}px`,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {user.Role !== "user" && (
              <button
                className="comment-item admin-delete"
                onClick={(e) => {
                  e.stopPropagation();
                  setAdminModal({ open: true, id: activeComment.ID });
                }}
              >
                <Trash className="menu-img delete" color="#870000" />
                Admin Delete
              </button>
            )}

            {(user?.ID === posterId || user?.ID === activeComment.UserID) && (
              <button
                className="comment-item delete"
                onClick={(e) => {
                  e.stopPropagation();
                  showDeleteModal(activeComment.ID);
                  closeMenu();
                }}
              >
                <Trash className="comment-menu-img delete" color="#EF4444" />
                Delete
              </button>
            )}

            <button
              className="comment-item report"
              onClick={(e) => {
                e.stopPropagation();
                closeMenu();
                setShowReportModal({
                  open: true,
                  id: activeComment.ID,
                });
              }}
            >
              <Flag className="comment-menu-img report" />
              Report
            </button>
          </div>,
          document.body,
        )}
      {loading && <Loading />}
    </>
  );
};

export default Comments;
