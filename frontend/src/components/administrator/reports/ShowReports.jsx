import React, { useEffect, useState } from "react";
import { GetReport } from "../../../utils/reports/funcs";
import { useNavigate } from "react-router-dom";
import { API } from "../../../api/general";
import { formatTimeAgo, LimitLength } from "../../../utils/helpers";
import "../css/Reports.css"

const tableHead = [
  "ID",
  "Content",
  "Object ID",
  "Object Type",
  "Reporter ID",
  "Created At",
  "View Object",
];
// 0 : "reportId"
// 1 :"content"
// 2 : "objectId"
// 3 : "objectType"
// 4 : "reporterId"
// 5 : "createdAt"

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
      <div className="reports">
        {reports.length && (
          <>
            <table className="reports-table">
              <thead>
                <tr>
                  {tableHead.map((key) => (
                    <th key={key}> {key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reports.map((report, row) => (
                  <tr key={row}>
                    {Object.entries(report).map(([key, value], col) => (
                      <td key={col}> {LimitLength(value, 30)}</td>
                    ))}
                    <td>
                      <button
                        onClick={() => {
                          report.objectType === "post_comments"
                            ? getComment(report.objectId)
                            : navigate(
                                `${PATHS[report.objectType]}${report.objectId}`,
                              );
                        }}
                      >
                        View Object
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </div>
    </>
  );
};

export default ShowReports;
