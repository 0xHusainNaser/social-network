import { API } from "./general";

const API_URL = "/api";

export const GetUserID = async () => (await API("profile")).Profile.ID;
