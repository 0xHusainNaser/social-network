import React, { useEffect, useRef, useState } from "react";
import { API } from "../../../api/general";
import { ChangeMaintenance } from "../../../utils/administrator/funcs";
import "../css/Maintenance.css";
import Button from "@mui/material/Button";
import SendIcon from "@mui/icons-material/Send";
import SyncIcon from "@mui/icons-material/Sync";
import ShowConfig from "../config/ShowConfig";

const ShowMaintenance = ({ sync, syncValue, isOwner }) => {
  const [mode, setMode] = useState(false);
  const configSubmitRef = useRef(null);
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
        <div className="maintenance-header">
          <p>Maintenance Mode</p>
          <div className="maintenance-header-actions">
            <Button                   sx={{color: '#9969ff' , border: "1px solid #9969ff"}}
             variant="outlined" endIcon={<SyncIcon />} onClick={sync}>
              Sync
            </Button>
            <Button
              variant="contained"
                                sx={{ backgroundColor: '#9969ff', color: '#FFFFFF' }}
              
              endIcon={<SendIcon />}
              onClick={() => configSubmitRef.current?.()}
            >
              Send
            </Button>
          </div>
        </div>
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
        <ShowConfig syncValue={syncValue} submitRef={configSubmitRef} />
      </div>
    </>
  );
};

export default ShowMaintenance;
