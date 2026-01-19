import { useState } from "react";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  // const [password, setpassword] = useState("");
  const send = async () => {
    // console.log(username);
    // console.log(password);
    const body = { username, password };
    const res = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "include",
    });
    const data = await res.json();
    console.log("data", data);
  };
  return (
    <>
      <div>Hi</div>
      <br />
      <hr />
      <br />
      <label>
        Username:
        <input
          // placeholder="Username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
      </label>
      <br />
      <hr />
      <br />
      <label>
        Password:
        <input
          // placeholder="Username"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <br />
      <br />
      <hr />
      <br />
      <button onClick={send}>Sign in</button>
    </>
  );
};

export default Login;
