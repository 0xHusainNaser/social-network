import { useState } from "react";
import { loginReq } from "../api/auth";
import Register from "./register.tsx";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showRegister, setShowRegister] = useState(false);

  if (showRegister) {
    return <Register onBack={() => setShowRegister(false)} />;
  }

  return (
    <>
      <div className="border-2 p-6 rounded-xl text-3xl">
        <div className=" mb-3">login</div>
        <hr />
        <label htmlFor="username">Username:</label>
        <input
          type="text"
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
        />
        <hr />
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
        />
        <hr />
        <button
          onClick={() => loginReq(username, password)}
          className="mt-3 active:scale-95 hover:opacity-80 transition duration-1000"
        >
          Sign in
        </button>
        <button
          onClick={() => setShowRegister(true)}
          className="ml-4 active:scale-95 hover:opacity-80 transition duration-300"
        >
          Register
        </button>
      </div>
    </>
  );
};

export default Login;
