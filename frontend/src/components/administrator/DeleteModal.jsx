import React, { useEffect, useState } from "react";
import { GetReport } from "../../utils/reports/funcs";
import { API } from "../../api/general";

const DeleteModal = ({ open, setter, allObjs, onCancel, objType, objId }) => {
  const [reports, setReports] = useState(null);
  const [selectedReport, setSelectedReport] = useState("");
  const [reason, setReason] = useState("");
  if (!open) return null;
  useEffect(() => {
    const asyncEffect = async () => {
      const data = await GetReport(objType, objId);
      setReports(data);
    };
    asyncEffect();
  }, []);

  const deletePost = async () => {
    console.log("rID:", selectedReport, ", pID:", objId, ", reason:", reason);

    try {
      await API("/admin/posts", "DELETE", {
        reportId: Number(selectedReport),
        postId: objId,
        reason,
      });
      setter(allObjs.filter((post) => post.ID !== objId));
    } catch (error) {}
  };

  return (
    <>
      <div>
        <div>
          <h3>Delete Post</h3>
          <p>Give a reason to delete</p>
          <div>
            <p>Reports</p>
            <select
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
            >
              <option value="" disabled hidden>
                Select a report
              </option>
              {reports &&
                reports.map((report) => (
                  <option key={report.reportId} value={report.reportId}>
                    {report.content}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <p>Reason</p>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            ></textarea>
          </div>
        </div>
        <button onClick={onCancel}>Cancel</button>
        <button onClick={deletePost}>Delete</button>
      </div>
    </>
  );
};

export default DeleteModal;
