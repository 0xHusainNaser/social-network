export const send = async (username: string, password: string) => {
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
  // console.log(username, password)
  return data;
};
