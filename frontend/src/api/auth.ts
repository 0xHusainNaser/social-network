export const loginReq = async (username: string, password: string) => {
  const body = { username, password };

  // request made
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "include",
  });

  // requested data
  const data = await res.json();
  console.log("loginRes:", data);
  return data;
};

export const registerReq = async (
  username: string,
  nickName: string,
  firstName: string,
  lastName: string,
  dateOfBirth: string,
  gender: string,
  email: string,
  password: string,
) => {
  // we have to add also (avatar,About me)
  const body = { username, nickName, firstName, lastName, dateOfBirth, gender, password, email };

  const res = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "include",
  });

  const data = await res.json();
  console.log("registerRes:", data);

  return data;
};
