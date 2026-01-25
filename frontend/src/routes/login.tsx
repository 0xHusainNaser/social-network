import { useState } from "react";
import { loginReq } from "../api/auth";
import TextInput from "../components/inputs/textInput.tsx";
import OnClickBtn from "../components/buttons/onClickButton.tsx";
import LinkButton from "../components/buttons/linkButton.tsx";
import FormError from "../components/formError.tsx";
import { Navigate } from "react-router-dom";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [result, setResult] = useState<string[]>([]);

  if (result[0] === "User Login Successfully") {
    return <Navigate to="/" />;
  }

  return (
    <>
      <form className="border-2 p-6 rounded-xl text-3xl max-w-159 m-8">
        <div className=" mb-3">login</div>
        <FormError
          type="Invalid credentials"
          heading="credentials"
          errors={result}
          addClasses="border-3 mb-1 rounded-sm"
        />
        <hr />
        <TextInput
          type="username"
          heading="Username"
          hook={setUsername}
          required={true}
          errors={result}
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
          func={async (e) => {
            e.preventDefault();
            const data = await loginReq(username, password);
            setResult([data["Login"]]);
          }}
        />
        <LinkButton heading="Register" path="/register" />
      </form>
    </>
  );
};

export default Login;
