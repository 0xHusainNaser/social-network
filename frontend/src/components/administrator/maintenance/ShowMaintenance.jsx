import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import { ChangeMaintenance } from "../../../utils/administrator/funcs";
import "../css/Maintenance.css";
const ShowMaintenance = () => {
  const [mode, setMode] = useState(false);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/maintenance")).Maintenance["maintenance"];
      setMode(data);
    };
    asyncEffect();
  }, []);

  return (
    <>
      <div className="maintenance">
        <p>Maintenance Mode</p>
        <div
          onClick={() => {
            ChangeMaintenance(!mode);
            setMode(!mode);
          }}
          className={`maintenance-toggle ${mode ? "on" : "off"}`}
        >
          <div className="maintenance-toggle-circle" />
        </div>
        <p>{mode ? "OFF" : "ON"}</p>
      </div>
    </>
  );
};

export default ShowMaintenance;
