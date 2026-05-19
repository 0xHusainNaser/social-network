import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import { SetConfigMaxMin } from "../../../utils/administrator/funcs";

/*
    Time = minute
    FileSize = byte
    Life = hours
    Number = k
*/
const ShowConfig = () => {
  const [config, setConfig] = useState({});
  const [fileSize, setFileSize] = useState(0);
  const [timeToClean, setTimeToClean] = useState(0);
  const [timeToDelete, setTimeToDelete] = useState(0);
  const [LogsLife, setLogsLife] = useState(0);
  const [maxLogs, setMaxLogs] = useState(0);
  useEffect(() => {
    const asyncEffect = async () => {
      const data = (await API("/admin/config")).Config;
      setConfig(data);
    };
    asyncEffect();
  }, []);
  console.log(config);

  return (
    <>
      <div>ShowConfig</div>
      {Object.entries(config).map(([Key, value]) => {
        const { min, max } = SetConfigMaxMin(Key);

        return (
          <>
            <label>{Key}: </label>
            <input
              type="range"
              value={value}
              min={min}
              max={max}
              title={value}
            />
          </>
        );
      })}
    </>
  );
};

export default ShowConfig;
