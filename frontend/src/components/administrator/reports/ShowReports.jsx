import React, { useEffect, useState } from "react";
import { GetReport } from "../../../utils/reports/funcs";
import { useNavigate } from "react-router-dom";
import { API } from "../../../api/general";
import { formatTimeAgo } from "../../../utils/helpers";

const ShowReports = () => {
  const [reports, setReports] = useState([]);
  const navigate = useNavigate();
  const PATHS = {
    users: "/profile/",
    posts: "/post/",
    post_comments: "/comment/",
    direct_messages: "/dms/",
    chat_messages: "",
    events: "",
    groups: "/group/",
  };
  useEffect(() => {
    const asyncEffect = async () => {
      const data = await GetReport();
      setReports(data);
    };
    asyncEffect();
  }, []);

  const getComment = async (commentId) => {
    const postId = (await API("/comments", "PUT", { commentId })).Comments
      .PostID;

    navigate(`/post/${postId}`, {
      state: { commentId },
    });
  };

  return (
    <>
      <div>ShowReports</div>
      <div className="blue-box">
        {reports &&
          reports.map((report) => (
            <div key={report.reportId} className="red-box">
              <p>Report ID: {report.reportId}</p>
              <p>Content: {report.content}</p>
              <p>Object ID: {report.objectId}</p>
              <p>Object Type: {report.objectType}</p>
              <p>Created: {formatTimeAgo(report.createdAt)}</p>
              <button
                onClick={() => {
                  report.objectType === "post_comments"
                    ? getComment(report.objectId)
                    : navigate(`${PATHS[report.objectType]}${report.objectId}`);
                }}
              >
                See The Object
              </button>
            </div>
          ))}
      </div>
    </>
  );
};

export default ShowReports;
