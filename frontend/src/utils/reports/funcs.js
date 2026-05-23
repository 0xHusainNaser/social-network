import { API } from "../../api/general";

export const SendReport = async (content, objectId, objectType) => {
  await API("/reports", "POST", { content, objectId, objectType });
};

export const GetReport = async (reportId = 0) => {
  return (await API("/admin/reports", "PUT", { reportId })).Reports;
};
