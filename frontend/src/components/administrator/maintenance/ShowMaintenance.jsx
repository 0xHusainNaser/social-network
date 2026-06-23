import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import { ChangeMaintenance } from "../../../utils/administrator/funcs";
import "../css/Maintenance.css";
const ShowMaintenance = ({ sync, syncValue, isOwner }) => {
  const [mode, setMode] = useState(false);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/maintenance")).Maintenance["maintenance"];
      setMode(data);
    };
    asyncEffect();
  }, [syncValue]);

  return (
    <>
      <div className="maintenance">
        <p>Maintenance Mode</p>
        <div className="maintenance-controls">
          <button onClick={sync}>Sync</button>
          <div
            onClick={() => {
              if (!isOwner) return;
              ChangeMaintenance(!mode);
              setMode(!mode);
            }}
            className={`maintenance-toggle ${mode ? "on" : "off"}  ${!isOwner ? "maintenance-disabled" : ""}`}
          >
            <div className="maintenance-toggle-circle" />
          </div>
        </div>
      </div>
    </>
  );
};

export default ShowMaintenance;
