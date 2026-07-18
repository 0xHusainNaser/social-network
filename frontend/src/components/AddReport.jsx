import React, { useState } from "react";
import { SendReport } from "../utils/reports/funcs";
import { createPortal } from "react-dom";

const AddReport = ({ objectId, objectType, onCancel }) => {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    if (!content.trim() || loading) return;

    try {
      setLoading(true);

      await SendReport(content, objectId, objectType);

      setContent("");
      onCancel();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return createPortal(
    <div className="modal-overlay" onClick={onCancel}>
      <div
        className="confirm-box"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <h3>Submit Your Report</h3>

        <p>Please enter the details of your report below</p>

        <textarea
          autoFocus
          placeholder="Write your report here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />

        <div className="confirm-actions">
          <button type="button" onClick={onCancel}>
            Cancel
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!content.trim() || loading}
          >
            {loading ? "Sending..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>,
    document.getElementById("modal-root"),
  );
};

export default AddReport;
