import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import { LimitLength } from "../../../utils/helpers";
import "../css/Logs.css";

import { DataGrid } from "@mui/x-data-grid";

const excludedKeys = ["note", "response", "headers", "createdAt"];

const ShowLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timer, setTimer] = useState(5);

  const fetchLogs = async () => {
    try {
      setLoading(true);

      const data = await API("/admin/logs");

      setLogs(data.Logs.slice(0, 100));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setTimer(5);
    }
  };

  useEffect(() => {
    fetchLogs();

    const interval = setInterval(fetchLogs, 5000);

    const timerInterval = setInterval(() => {
      setTimer((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => {
      clearInterval(interval);
      clearInterval(timerInterval);
    };
  }, []);

  const columns =
    logs.length > 0
      ? Object.keys(logs[0])
          .filter((key) => !excludedKeys.includes(key))
          .map((key) => ({
            field: key,
            headerName: key.toUpperCase(),
            flex: 1,
            minWidth: 150,
            sortable: true,
            renderCell: (params) => (
              <span title={String(params.value ?? "")}>
                {LimitLength(params.value)}
              </span>
            ),
          }))
      : [];

  const rows = logs.map((log, index) => ({
    id: log.id ?? index,
    ...log,
  }));

  return (
    <div className="logs">
      <p>Next Update In {timer}s</p>

      <div className="logs-grid-container">
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pagination
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 5 },
            },
          }}
          pageSizeOptions={[5, 10, 25, 50]}
        />
      </div>
    </div>
  );
};

export default ShowLogs;
