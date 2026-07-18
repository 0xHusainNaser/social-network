import { Fragment } from "react";
import { Link } from "react-router-dom";
import "./css/MentionInput.css";

const RenderMentions = ({ text, users }) => {
  const usernameToId = {};
  const userEntries = Array.isArray(users) ? users : Object.entries(users || {});

  userEntries.forEach(([id, username]) => {
    if (typeof username === "string" && username.trim()) {
      usernameToId[username.toLowerCase()] = id;
    }
  });

  const parts = String(text ?? "").split(/(@[a-zA-Z0-9_.-]+)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (!part.startsWith("@")) {
          return <Fragment key={index}>{part}</Fragment>;
        }

        const username = part.slice(1);
        const id = usernameToId[username.toLowerCase()];

        if (!id) {
          return <Fragment key={index}>{part}</Fragment>;
        }

        return (
          <Link onClick={(e) => {
    e.stopPropagation();
  }} key={index} to={`/profile/${id}`} className="mention-input__mention">
            {part}
          </Link>
        );
      })}
    </>
  );
};

export default RenderMentions;