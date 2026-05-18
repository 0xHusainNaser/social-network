import React, { useEffect, useState } from "react";
import { GetReport } from "../../../utils/reports/funcs";
import { useNavigate } from "react-router-dom";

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

  return (
    <>
      <div>ShowReports</div>
      {reports &&
        reports.map((report) => (
          <div key={report.reportId} className="red-box">
            <p>ID: {report.reportId}</p>
            <p>Content: {report.content}</p>
            <p>Object ID: {report.objectId}</p>
            <p>Object Type: {report.objectType}</p>
            <p>Created: {report.createdAt}</p>
            <button
              onClick={() => {
                navigate(`${PATHS[report.objectType]}${report.objectId}`);
              }}
            >
              See The Object
            </button>
          </div>
        ))}
    </>
  );
};

export default ShowReports;
