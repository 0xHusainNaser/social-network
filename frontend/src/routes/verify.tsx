import { useEffect, useRef, useState } from "react";
import { verifyreq } from "../api/auth";
import OnClickBtn from "../components/buttons/onClickButton";
import TextInput from "../components/inputs/textInput";
import LinkButton from "../components/buttons/linkButton";
import { Navigate, useSearchParams } from "react-router-dom";

const sendFunc = async (
  token: string,
  email: string,
  errorsHook: React.Dispatch<React.SetStateAction<string[]>>,
) => {
  console.log("sending");
  const data = await verifyreq(token, email);
  if (
    data["Verify"] &&
    data["Verify"] == "Email verified and account created"
  ) {
    errorsHook(["success"]);
  } else {
    errorsHook(["verifyToken"]);
  }
};

// { Verify: "Email verified and account created" }

const Verify = () => {
  const [send, setSend] = useState(false);
  const first = useRef(true);

  const [emailParam] = useSearchParams();
  const [verifyToken, setVerifyToken] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    sendFunc(verifyToken, email, setErrors);
  }, [send]);

  let email = emailParam.get("email") || "";
  if (!email || email === "") {
    return <Navigate to="/register" />;
  }

  if (errors[0] === "success") {
    return <Navigate to="/login" />;
  }

  return (
    <div className="m-10">
      <p>
        A verification code has been sent to <span>{email}</span>
        .<br />
        Enter it below to complete your registration.
      </p>
      <TextInput
        type="verifyToken"
        heading="Token"
        hook={setVerifyToken}
        required={true}
        errors={errors}
      />
      <OnClickBtn heading="Verify" type="submit" func={() => setSend(!send)} />
      {/* what to do with this button? */}
      <OnClickBtn heading="Send Code Again" />
      <LinkButton heading="Back to Register" path="/register" />
    </div>
  );
};

export default Verify;
