import { API } from "../../api/general";

export const SendReport = async (content, objectId, objectType) => {
  await API("/reports", "POST", { content, objectId, objectType });
};

export const GetReport = async (
  objectType = "",
  objectId = 0,
  reportId = 0,
) => {
  return (
    await API("/admin/reports", "PUT", { objectType, objectId, reportId })
  ).Reports;
};
