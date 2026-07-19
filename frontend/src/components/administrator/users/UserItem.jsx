import React, { useEffect, useState } from "react";
import { useDraggable } from "@dnd-kit/core";
import defaultPfp from "../../../assets/images/default_pfp.jpg";
import { getUserAndAvatar } from "../../../utils/helpers";
import { ImageFromBytes } from "../../ImageFromBytes";

const renderCard = (user, extraClass) => (
  <div className={`cu-card ${extraClass}`}>
    <div className="cu-avatar">
      {user.HasAvatar ? (
        <ImageFromBytes bytes={user.avatar} />
      ) : (
        <img src={defaultPfp} alt={user.Username} />
      )}
    </div>
    <span className="cu-username">{user.Username}</span>
  </div>
);

const UserItem = ({ user, from, overlay = false, me}) => {
  const [fulluser, setFulluser] = useState({});
  const [draggable, setDraggable] = useState(me?.ID !== user.ID);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = await getUserAndAvatar(user.ID, true);
      setFulluser(data);
    };
    asyncEffect();
  }, [user.ID]);
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: user.ID,
      data: {
        user: fulluser,
        from,
      },
    });

  if (overlay) {
    return renderCard(fulluser, "dragging");
  }

const style = {
  transform: transform
    ? `translate3d(${transform.x}px, ${transform.y}px, 0)`
    : undefined,
  opacity: isDragging ? 0.4 : 1,
  zIndex: isDragging ? 1000 : "auto",
  cursor: draggable ? (isDragging ? "grabbing" : "grab") : "not-allowed",
};

return (
  <div
    ref={setNodeRef}
    style={style}
    {...(draggable
      ? {
          ...attributes,
          ...listeners,
        }
      : {})}
  >
    {renderCard(fulluser, "")}
  </div>
);
};

export default UserItem;
