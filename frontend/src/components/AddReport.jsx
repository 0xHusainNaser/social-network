import React, { useState } from "react";
import { SendReport } from "../utils/reports/funcs";
import { createPortal } from 'react-dom'


const AddReport = ({ objectId, objectType, onCancel }) => {
  const [content, setContent] = useState("");

  return createPortal(
    <div className="modal-overlay">
      <div className="confirm-box">
        <h3>Submit Your Report</h3>
        <p>Please enter the details of your report below</p>
        <textarea
          autoFocus
          placeholder="Write your report here..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
        ></textarea>
        <div className="confirm-actions">
          <button onClick={onCancel}>Cancel</button>

          <button
            onClick={() => {
              SendReport(content, objectId, objectType);
              onCancel();
            }}
            disabled={!content.trim()}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>, document.getElementById('modal-root')
  );
};

export default AddReport;
