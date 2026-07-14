import { API } from "../../api/general";

export const EditRole = async (userId, role) => {
  await API("/admin/users", "PATCH", { userId, role });
};
export const DeleteUser = async (userId) => {
  await API("/admin/users", "DELETE", { userId });
};
export const BanUser = async (userId, expiry = null) => {
  await API("/admin/users", "POST", { userId, expiry });
};

export const ChangeMaintenance = async (mode) => {
  await API("/admin/maintenance", "POST", { mode });
};

export const ConfigModify = async (config) => {
  await API("/admin/config", "PATCH", config);
};

//helpers

export const SetConfigMaxMin = (key) => {
  const limits = {
    maxFileSize: {
      min: 1024 * 2,
      max: 1024 * 1024 * 50,
    },

    timeToCleanLogs: {
      min: 5,
      max: 60 * 24,
    },

    timeToDeleteMessage: {
      min: 1,
      max: 60 * 24 * 30,
    },

    logsLifeSpan: {
      min: 1,
      max: 24 * 30 * 6,
    },

    numberOfMaxLogs: {
      min: 20,
      max: 500_000,
    },
  };

  return limits[key] ?? { min: 0, max: 100 };
};

export const BytesConvertor = (bytes) => {
  if (bytes < 0) return "Default";
  if (bytes === 0) return "0B";

  const units = ["B", "KB", "MB", "GB", "TB", "PB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));

  const value = bytes / Math.pow(1024, i);

  return `${parseFloat(value.toFixed(1))}${units[i]}`;
};

export const MinutesConvertor = (minutes) => {
  if (minutes === -2 || minutes === 0) return "0 Minutes";
  if (minutes < 0) return "Default";

  const units = [
    { label: "Year", value: 525600 },
    { label: "Month", value: 43200 },
    { label: "Day", value: 1440 },
    { label: "Hour", value: 60 },
    { label: "Minute", value: 1 },
  ];

  for (const unit of units) {
    if (minutes >= unit.value) {
      const value = minutes / unit.value;
      const formatted = parseFloat(value.toFixed(1));

      return `${formatted} ${unit.label}${formatted !== 1 ? "s" : ""}`;
    }
  }
};

export const NumberConvertor = (num) => {
  if (num < 0) return "Default";
  if (num < 1000) return num.toString();

  const units = ["K", "M", "B", "T"];
  let unitIndex = -1;

  while (num >= 1000 && unitIndex < units.length - 1) {
    num /= 1000;
    unitIndex++;
  }

  return `${parseFloat(num.toFixed(1))}${units[unitIndex]}`;
};

export const GetAge = (dateString) => {
  const birth = new Date(dateString);
  const now = new Date();

  let age = now.getFullYear() - birth.getFullYear();

  // Compare only month
  if (now.getMonth() < birth.getMonth()) {
    age--;
  }

  return age;
};

export const GetCurrentDateTime = () => {
  const now = new Date();

  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const day = String(now.getUTCDate()).padStart(2, "0");
  const hours = String(now.getUTCHours()).padStart(2, "0");
  const minutes = String(now.getUTCMinutes()).padStart(2, "0");
  const seconds = String(now.getUTCSeconds()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
};
