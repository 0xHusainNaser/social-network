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
  nickName: string,
  firstName: string,
  lastName: string,
  dateOfBirth: string,
  email: string,
  password: string,
) => {
  // we have to add also (avatar,About me)
  if (!nickName) nickName = firstName[0] + lastName;
  const body = { nickName, firstName, lastName, password, email, dateOfBirth };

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
