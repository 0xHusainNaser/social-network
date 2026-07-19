import React, { useState } from "react";
import { API } from "../api/general";
import { CapitalizeFirstAlpha } from "../utils/helpers";
import "./css/CreateGroup.css";
import { createPortal } from "react-dom";

const CreateGroup = ({ setGroups, onClose }) => {
  const [data, setData] = useState({
    title: "",
    description: "",
  });

  const onCreate = async () => {
    if (!data.title.trim() || !data.description.trim()) {
      return;
    }

    const newData = {
      title: CapitalizeFirstAlpha(data.title.trim()),
      description: data.description.trim(),
    };

    await API("/groups", "POST", newData);

    const memberships = (await API("/members", "PUT")).GroupMembers;

    const temp = await Promise.all(
      memberships.map(async (g) => {
        const data = (await API("/groups", "PUT", { groupId: g.groupId }))
          .Groups;

        return {
          id: g.groupId,
          title: data.title,
          desc: data.description,
        };
      })
    );

    setGroups(temp);
    setData({ title: "", description: "" });
    onClose();
  };

  return createPortal (
    <div className="create-group-overlay" onClick={onClose}>
      <div className="create-group-form" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="close-create-group"
          onClick={onClose}
        >
          ×
        </button>

        <h2>Create Group</h2>

        <label>
          Group Title
          <input
            type="text"
            value={data.title}
            placeholder="Enter your group title"
            onChange={(e) =>
              setData({
                ...data,
                title: e.target.value,
              })
            }
          />
        </label>

        <label>
          Group Description
          <input
            type="text"
            value={data.description}
            placeholder="Enter your group description"
            onChange={(e) =>
              setData({
                ...data,
                description: e.target.value,
              })
            }
          />
        </label>

        <button type="button" className="create-submit-btn" onClick={onCreate}>
          Create
        </button>
      </div>
    </div>, document.getElementById("modal-root")
  );
};

export default CreateGroup;