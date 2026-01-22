import { useState } from "react";
import { loginReq } from "../api/auth";
import TextInput from "../components/textInput.tsx";
import OnClickBtn from "../components/onClickButton.tsx";
import LinkButton from "../components/linkButton.tsx";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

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
        <OnClickBtn
          type="submit"
          heading="Sign in"
          func={(e) => {
            e.preventDefault();
            loginReq(username, password);
          }}
        />
      <LinkButton heading="Register" path="/register" />
      </form>
    </>
  );
};

export default Login;
