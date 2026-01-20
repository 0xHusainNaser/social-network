import { useState } from "react";
import { send } from "../api/auth"

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  
  return (
    <>
      <div className="border-2 p-6 rounded-xl text-3xl">
        <div className=" mb-3">login to continue</div>
        <hr />
        <label htmlFor="username">
          Username:
        </label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
          />
        <hr />
        <label htmlFor="password">
          Password:
        </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
          />
        <hr />
        <button 
          onClick={() => send(username, password)}
          className="mt-3 active:scale-95 hover:opacity-80 transition duration-1000"
        >
          Sign in</button>
      </div>
    </>
  );
};

export default Login;
