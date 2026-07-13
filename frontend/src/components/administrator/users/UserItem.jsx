import React from "react";
import { useDraggable } from "@dnd-kit/core";
import defaultPfp from "../../../assets/images/default_pfp.jpg";

const UserItem = ({ user, from }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: user.ID,
      data: {
        user,
        from,
      },
    });

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    opacity: isDragging ? 0.6 : 1,
    zIndex: isDragging ? 1000 : "auto",
  };

  return (
    <div
      className={`cu-card ${isDragging ? "dragging" : ""}`}
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
    >
      <div className="cu-avatar">
        <img src={user.Avatar || defaultPfp} alt={user.Username} />
      </div>
      <span className="cu-username">{user.Username}</span>
    </div>
  );
};

export default UserItem;
