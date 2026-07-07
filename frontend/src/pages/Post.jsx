import React, { useEffect, useState } from "react";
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
import { Flag } from "lucide-react";
const Post = ({user}) => {
  const id = Number(useParams().id) || useNavigate()("/error");
  const [post, setPost] = useState({});
  const [comments, setComments] = useState([]);
  const navigate = useNavigate();
  const [showReportModel, setShowReportModal] = useState({
    open: false,
    id: null,
  });
  const location = useLocation();
  const reportedComment = location.state?.commentId;

  useEffect(() => {
    fetchPost();
  }, []);
  const fetchPost = async () => {
    const res = await API("/posts", "PUT", { postId: id });

    const enriched = await enrichPosts([res.Posts]);

    setPost(enriched[0]);
  };

  return (
    <div className=" post-page-container">
      <div key={post.ID} className="post-page">
        <div>
          <div className="post-userInfo">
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
              <p className="post-username">{post?.user?.Profile?.Username}</p>
              <p className="post-date">{formatTimeAgo(post.CreatedAt)}</p>
            </div>
             <button
             className="post-report-btn"

            onClick={(e) => {
              e.stopPropagation();
              setShowReportModal({ open: true, id: post.ID });
            }}
          >
            <Flag className="menu-img report" />
            Report
          </button>
          </div>
  
          <pre className="post-body">{post.Body}</pre>
          {post.image && <ImageFromBytes bytes={post.image} cName="full-post-image" />}
        </div>
        <div className="post-reactions">
          <Reactions data={post.Reactions} />
        </div>
      </div>
      <div className="comment-section">
        <Comments 
          user={user}
          posterId={post.UserID}
          postId={post.ID}
          comments={comments}
          setComments={setComments}
          reportedComment={reportedComment}
        />
        <AddComments
          postId={post.ID}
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
    </div>
  );
};

export default Post;
