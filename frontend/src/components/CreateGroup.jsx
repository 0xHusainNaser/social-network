import React, { useState } from "react";
import { API } from "../api/general";
import { CapitalizeFirstAlpha } from "../utils/helpers";

const CreateGroup = ({ setGroups }) => {
  const [data, setData] = useState({ title: "", description: "" });
  const onCreate = async () => {
    const newData = {
      title: CapitalizeFirstAlpha(data.title),
      description: data.description,
    };
    setData(newData);
    const res = await API("/groups", "POST", newData);
    const get = (await API("/groups")).Groups;
    setGroups(get);
  };
  return (
    <div>
      <label>
        Group Title:{" "}
        <input
          type="text"
          value={data.title}
          placeholder="Enter your Group title"
          onChange={(e) => setData({ ...data, title: e.target.value })}
        />
      </label>
      <label>
        Group Title:{" "}
        <input
          type="text"
          value={data.description}
          placeholder="Enter your Group title"
          onChange={(e) => setData({ ...data, description: e.target.value })}
        />
      </label>
      <button onClick={onCreate}>Create Group</button>
    </div>
  );
};

export default CreateGroup;
