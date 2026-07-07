import React, { useEffect, useState } from "react";
import { API } from "../../../api/general";
import { LimitLength } from "../../../utils/helpers";
import "../css/Logs.css";

import Box from "@mui/material/Box";
import { DataGrid } from "@mui/x-data-grid";

const ShowLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timer, setTimer] = useState(5);

  const excludedKeys = ["note", "response", "headers", "createdAt"];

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

      <Box
        className="logs-grid-container"
        sx={{
          height: 650,
          width: "100%",
          borderRadius: "18px",
          overflow: "hidden",

          background: "rgba(36,36,40,.82)",
          backdropFilter: "blur(18px)",
          WebkitBackdropFilter: "blur(18px)",

          border: "1px solid #ffffff0d",

          boxShadow:
            "0 8px 32px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.02)",
        }}
      >
        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          pageSizeOptions={[10, 25, 50]}
          sx={{
            border: "none",
            background: "transparent",
            color: "#e4e4e7",

            "& .MuiDataGrid-main": {
              background: "transparent",
            },

            "& .MuiDataGrid-columnHeaders": {
              background: "#ac1d1d08",
              backdropFilter: "blur(18px)",
              borderBottom: "1px solid rgba(255,255,255,.05)",
            },

            "& .MuiDataGrid-columnHeaderTitle": {
              fontWeight: 600,
              color: "#1a191c",
              letterSpacing: ".3px",
            },

            "& .MuiDataGrid-row": {
              background: "transparent",
              transition: ".2s",
            },

            "& .MuiDataGrid-row:hover": {
              background: "rgba(255,255,255,.03)",
            },

            "& .MuiDataGrid-cell": {
              borderBottom: "1px solid rgba(255,255,255,.035)",
            },

            "& .MuiDataGrid-footerContainer": {
              borderTop: "1px solid rgba(255,255,255,.05)",
              background: "rgba(255,255,255,.02)",
            },

            "& .MuiTablePagination-root": {
              color: "#d4d4d8",
            },

            "& .MuiSvgIcon-root": {
              color: "#bcbcbc",
            },

            "& .MuiDataGrid-columnSeparator": {
              display: "none",
            },

            "& .MuiDataGrid-cell:focus, & .MuiDataGrid-columnHeader:focus": {
              outline: "none",
            },

            "& .MuiDataGrid-scrollbarFiller": {
              background: "transparent",
            },
          }}
        />
      </Box>
    </div>
  );
};

export default ShowLogs;
