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
