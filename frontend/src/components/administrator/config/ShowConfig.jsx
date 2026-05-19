import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import {
  BytesConvertor,
  ConfigModify,
  MinutesConvertor,
  NumberConvertor,
  SetConfigMaxMin,
} from "../../../utils/administrator/funcs";

/*
    Time = minute
    FileSize = byte
    Life = hours
    Number = k
*/
const ShowConfig = ({syncValue}) => {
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

  return (
    <>
      <div>
        ShowConfig
        {Object.entries(config).map(([key, value]) => {
          const { min, max } = SetConfigMaxMin(key);

          return (
            <>
              <div key={key}>
                <label>{key}: </label>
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
                <p>
                  {key == "maxFileSize" && BytesConvertor(volatile[key])}
                  {key == "numberOfMaxLogs" && NumberConvertor(volatile[key])}
                  {key == "logsLifeSpan" &&
                    MinutesConvertor(volatile[key] * 60)}
                  {["timeToDeleteMessage", "timeToCleanLogs"].includes(key) &&
                    MinutesConvertor(volatile[key])}
                </p>
                <button
                  onClick={(e) => {
                    setVolatile((prev) => ({
                      ...prev,
                      [key]: -1,
                    }));
                  }}
                >
                  set to default
                </button>
                {key == "timeToDeleteMessage" && (
                  <button
                    onClick={(e) => {
                      setVolatile((prev) => ({
                        ...prev,
                        [key]: -2,
                      }));
                    }}
                  >
                    zero
                  </button>
                )}
              </div>
            </>
          );
        })}
        <button onClick={() => ConfigModify(volatile)}>Send</button>
      </div>
    </>
  );
};

export default ShowConfig;
