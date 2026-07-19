import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import "../css/Maintenance.css";
import Button from "@mui/material/Button";
import RestoreIcon from "@mui/icons-material/Restore";

import {
  BytesConvertor,
  ConfigModify,
  MinutesConvertor,
  NumberConvertor,
  SetConfigMaxMin,
} from "../../../utils/administrator/funcs";
import { color } from "@mui/system";

/*
    Time = minute
    FileSize = byte
    Life = hours
    Number = k
*/

const header = [
  "Maximum Log File Size",
  "Log Cleanup Interval",
  "Message Retention Period",
  "Log Retention Period",
  "Maximum Log Files",
];

const ShowConfig = ({ syncValue, submitRef }) => {
  const [config, setConfig] = useState({});
  const [volatile, setVolatile] = useState({});
  const [banner, setBanner] = useState({});
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/config")).Config;
      setConfig(data);
      setVolatile(data);
      setBanner(
        Object.fromEntries(
          Object.entries(data).map((item) => {
            item[1] = 0;
            return item;
          }),
        ),
      );
    };
    asyncEffect();
  }, [syncValue]);

  useEffect(() => {
    if (!submitRef) return;

    submitRef.current = () => ConfigModify(volatile);

    return () => {
      submitRef.current = null;
    };
  }, [submitRef, volatile]);

  return (
    <div className="config-panel">
      <div className="config-list">
        {Object.entries(config).map(([key, value], i) => {
          const { min, max } = SetConfigMaxMin(key);

          return (
            <div className="config-item" key={key}>
              <label className="config-label" htmlFor={key}>
                {header[i]}
              </label>
              <div className="config-control">
                <input
                  id={key}
                  type="range"
                  value={volatile[key]}
                  min={min}
                  max={max}
                  onInput={(e) => {
                    setVolatile((prev) => ({
                      ...prev,
                      [key]: Number(e.target.value),
                    }));
                  }}
                  title={volatile[key]}
                />
                <p className="config-value">
                  {key == "maxFileSize" && BytesConvertor(volatile[key])}
                  {key == "numberOfMaxLogs" && NumberConvertor(volatile[key])}
                  {key == "logsLifeSpan" &&
                    MinutesConvertor(volatile[key] * 60)}
                  {["timeToDeleteMessage", "timeToCleanLogs"].includes(key) &&
                    MinutesConvertor(volatile[key])}
                </p>
              </div>
              <div className="config-actions">
                {key == "timeToDeleteMessage" && (
                  <Button
                    sx={{ color: "#9969ff", border: "1px solid #9969ff" }}
                    variant="outlined"
                    endIcon={<RestoreIcon />}
                    onClick={(e) => {
                      setVolatile((prev) => ({
                        ...prev,
                        [key]: -2,
                      }));
                    }}
                  >
                    zero
                  </Button>
                )}
                <Button
                  variant="contained"
                  sx={{ backgroundColor: "#9969ff", color: "#FFFFFF" }}
                  onClick={(e) => {
                    setVolatile((prev) => ({
                      ...prev,
                      [key]: -1,
                    }));
                  }}
                >
                  set to default
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ShowConfig;
