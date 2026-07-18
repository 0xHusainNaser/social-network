import { createPortal } from "react-dom";
import "./css/DeleteModal.css";
import { useEffect, useState } from "react";
import { GetReport } from "../../utils/reports/funcs";
import { API } from "../../api/general";
import { useNavigate } from "react-router-dom";


export default function DeleteModal({
  open,
  setter,
  allObjs,
  onCancel,
  objType,
  objId,
  location = "home",
}) {
  const [reports, setReports] = useState(null);
  const [selectedReport, setSelectedReport] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

  useEffect(() => {
    const asyncEffect = async () => {
      const data = await GetReport(objType, objId);
      setReports(data);
    };
    asyncEffect();
  }, []);

  const deletePC = async () => {
    setError("");
    const route = objType === "posts" ? "/admin/posts" : "/admin/comments";
    if (!selectedReport && !reason.trim()) {
      setError("Please select a report or provide a reason before deleting.");
      return;
    }

    setLoading(true);
    try {
      await API(route, "DELETE", {
        reportId: Number(selectedReport),
        [objType === "posts" ? "postId" : "commentId"]: objId,
        reason,
      });
      if (location === "home")
        setter(allObjs.filter((post) => post.ID !== objId));
      onCancel();
      navigate("/")
    } catch (err) {
      console.log(err);

      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);    }
  };

  if (!open) return null;

  return createPortal(
    <div className="modal-overlay">
      <div className="delete-modal-box">
        <h3>{objType === "posts" ? "Delete Post" : "Delete Comment"}</h3>
        <p>Give a reason to delete</p>

        <div className="delete-form">
          <div className="form-group">
            <p>Reports</p>
            <select
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
              disabled={!reports || reports.length === 0}
            >
              <option value="" disabled hidden>
                {reports ? "Select a report" : "There's no reports"}
              </option>

              {reports?.map((report) => (
                <option key={report.reportId} value={report.reportId}>
                  {report.content}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <p>Reason</p>
            <textarea
              placeholder="Write a reason (optional if report selected)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
        </div>

        {error && <p className="delete-error">{error}</p>}

        <div className="delete-actions">
          <button onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button onClick={deletePC} disabled={loading}>
            {loading ? "Please wait..." : "Delete"}
          </button>
        </div>
      </div>
    </div>,
    document.getElementById("modal-root"),
  );
}
