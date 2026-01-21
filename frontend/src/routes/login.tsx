import { useState } from "react";
import { loginReq } from "../api/auth";
import Register from "./register.tsx";
import TextInput from "../components/textInput.tsx";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showRegister, setShowRegister] = useState(false);

  if (showRegister) {
    return <Register onBack={() => setShowRegister(false)} />;
  }

  return (
    <>
      <form className="border-2 p-6 rounded-xl text-3xl">
        <div className=" mb-3">login</div>
        <hr />
        <TextInput
          type="username"
          heading="Username"
          hook={setUsername}
          required={true}
        />
        <hr />
        <TextInput
          type="password"
          heading="Password"
          hook={setPassword}
          required={true}
        />
        <hr />
        <button
          type="submit"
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
      </form>
    </>
  );
};

export default Login;
