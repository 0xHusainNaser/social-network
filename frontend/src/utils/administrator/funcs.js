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

//helpers

export const SetConfigMaxMin = (key) => {
  const limits = {
    maxFileSize: {
      min: 1024 * 2,
      max: 1024 * 1024 * 50,
    },

    timeToCleanLogs: {
      min: 1,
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
