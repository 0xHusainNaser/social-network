export const ProfileReq = async () => {
  // request made
  const res = await fetch("/api/profile", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  });

  // requested data
  const data = await res.json();
  console.log("ProfileReq:", data);
  return data;
};
