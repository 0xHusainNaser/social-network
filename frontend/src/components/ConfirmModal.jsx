import { createPortal } from "react-dom";
import "./css/ConfirmModal.css";

//HOW DOES IT WORK
// const [deleteModal, setDeleteModal] = useState({
//   open: false,
//   id: null
// })
// const showDeleteModal = async (postId) => {
//   setDeleteModal({
//     open: true,
//     id: postId
//   })
// }
// const hideDeleteModal = () => {
//   setDeleteModal({
//     open: false,
//     id: null
//   })
// }

// <ConfirmModal
//   open={deleteModal.open}
//   title="Delete Post"
//   message="Are you sure you want to delete this post?"
//   onConfirm={() => {
//     deletePost(deleteModal.id) THIS IS THE API CALL FUNCTION
//     hideDeleteModal()
//   }}
//   onCancel={hideDeleteModal}
// />

export default function ConfirmModal({
  open,
  title,
  message,
  onConfirm,
  onCancel,
  loading,
  error,
}) {
  if (!open) return null;

  return createPortal(
    <div className="modal-overlay">
      <div className="confirm-box">
        {error && <p className="modal-error">{error}</p>}
        <h3>{title}</h3>
        <p>{message}</p>

        <div className="confirm-actions">
          <button onClick={onCancel}>Cancel</button>

          <button onClick={onConfirm} disabled={loading}>
            {loading ? "Please wait..." : "Confirm"}
          </button>
        </div>
      </div>
    </div>,
    document.getElementById("modal-root"),
  );
}
