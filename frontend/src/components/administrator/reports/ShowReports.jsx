import React, { useEffect, useState } from "react";
import { GetReport } from "../../../utils/reports/funcs";
import { useNavigate } from "react-router-dom";
import { API } from "../../../api/general";
import { formatTimeAgo, LimitLength } from "../../../utils/helpers";
import "../css/Reports.css";
import { DataGrid } from "@mui/x-data-grid";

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

  const getComment = async (commentId, reportId) => {
    const postId = (
      await API("/admin/comments", "PUT", { commentId, reportId })
    )["Admin-Comments"].PostID;
    navigate(`/post/${postId}`, {
      state: { commentId, admin: true, reportId: reportId },
    });
  };
  const columns = [
    { field: "reportId", headerName: "ID", width: 90 },
    { field: "content", headerName: "Content", flex: 1 },
    { field: "objectId", headerName: "Object ID", width: 120 },
    { field: "objectType", headerName: "Object Type", width: 180 },
    { field: "reporterId", headerName: "Reporter ID", width: 120 },
    {
      field: "createdAt",
      headerName: "Created At",
      width: 170,
      valueGetter: (value) => formatTimeAgo(value),
    },
    {
      field: "view",
      headerName: "View Object",
      width: 150,
      sortable: false,
      filterable: false,
      renderCell: (params) => (
        <button
          className="view-button"
          onClick={() => {
            const report = params.row;

            if (report.objectType === "post_comments") {
              getComment(report.objectId, report.reportId);
            } else {
              navigate(`${PATHS[report.objectType]}${report.objectId}`, {
                state: { admin: true,reportId:report.reportId },
              });
            }
          }}
        >
          View
        </button>
      ),
    },
  ];

  const rows = reports.map((report) => ({
    id: report.reportId,
    ...report,
  }));

  return (
    <div className="reports">
      {reports.length > 0 ? (
        <DataGrid className="reports-table" rows={rows} columns={columns} />
      ) : (
        <div className="notify-empty notify-empty--page reports-empty">
          <p>No reports yet</p>
        </div>
      )}
    </div>
  );
};

export default ShowReports;
