// import React from "react";
// import { useNavigate } from "react-router-dom";
// import "./css/GroupCard.css";
// import { LimitLength } from "../utils/helpers";

// const GroupCard = ({ data, onClick = () => {} }) => {
//   const navigate = useNavigate();

//   return (
//     <div className="card">
//       <div className="card-details">
//         <p className="text-title">{LimitLength(data.title, 10)}</p>
//         <p className="text-body">
//           {data.description
//             ? LimitLength(data.description, 40)
//             : LimitLength(data.desc, 40)}
//         </p>
//       </div>
//       <button
//         className="card-button"
//         onClick={() => {
//           data.groupId
//             ? navigate(`/group/${data.groupId}`)
//             : navigate(`/group/${data.id}`);
//         }}
//       >
//         View Group
//       </button>
//     </div>
//   );
// };

// export default GroupCard;

import React from "react";
import { useNavigate } from "react-router-dom";
import "./css/GroupCard.css";
import { LimitLength } from "../utils/helpers";

const backgrounds = [
  "linear-gradient(135deg, #2b225f, #7c5cff)",
  "linear-gradient(135deg, #1f2937, #3b82f6)",
  "linear-gradient(135deg, #312e81, #9333ea)",
  "linear-gradient(135deg, #0f172a, #2563eb)",
  "linear-gradient(135deg, #3b0764, #a855f7)",
  "linear-gradient(135deg, #1e1b4b, #6366f1)",
  "linear-gradient(135deg, #111827, #4f46e5)",
  "linear-gradient(135deg, #18181b, #7c3aed)",
];

const GroupCard = ({ data, onClick = () => {} }) => {
  const navigate = useNavigate();

  const groupId = data.groupId || data.id;

  const bgIndex = groupId
    ? Number(groupId) % backgrounds.length
    : Math.floor(Math.random() * backgrounds.length);

  return (
    <div
      className="card"
      style={{
        background: backgrounds[bgIndex],
      }}
      onClick={onClick}
    >
      <div className="card-details">
        <p className="text-title">{LimitLength(data.title, 10)}</p>
        <p className="text-body">
          {data.description
            ? LimitLength(data.description, 40)
            : LimitLength(data.desc, 40)}
        </p>
      </div>

      <button
        className="card-button"
        onClick={(e) => {
          e.stopPropagation();

          groupId
            ? navigate(`/group/${groupId}`)
            : navigate(`/group/${data.id}`);
        }}
      >
        View Group
      </button>
    </div>
  );
};

export default GroupCard;