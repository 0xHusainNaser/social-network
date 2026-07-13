import React from "react";
import { useDraggable } from "@dnd-kit/core";
import defaultPfp from "../../../assets/images/default_pfp.jpg";

const renderCard = (user, extraClass) => (
  <div className={`cu-card ${extraClass}`}>
    <div className="cu-avatar">
      <img src={user.Avatar || defaultPfp} alt={user.Username} />
    </div>
    <span className="cu-username">{user.Username}</span>
  </div>
);

const UserItem = ({ user, from, overlay = false }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: user.ID,
      data: {
        user,
        from,
      },
    });

  if (overlay) {
    return renderCard(user, "dragging");
  }

  const style = {
    transform: transform
      ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
      : undefined,
    opacity: isDragging ? 0.4 : 1,
    zIndex: isDragging ? 1000 : "auto",
  };

  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {renderCard(user, "")}
    </div>
  );
};

export default UserItem;
