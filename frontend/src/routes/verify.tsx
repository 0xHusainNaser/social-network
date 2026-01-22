import { useState } from "react";
import { verifyreq } from "../api/auth";
import OnClickBtn from "../components/onClickButton";
import TextInput from "../components/textInput";
import LinkButton from "../components/linkButton";
import { Navigate, useSearchParams } from "react-router-dom";

// interface VerifyProps {
//   email?: string;
//   onVerify?: () => void;
// }
// { email = ""}: VerifyProps
const Verify = () => {
  const [emailParam, ] = useSearchParams();
  let email = emailParam.get("email")
  if (!email || email === "") {
    return <Navigate to="/register"/>
  }
  const [verifyToken, setVerifyToken] = useState("");
  return (
    <>
      <p>
        A verification code has been sent to <span>{email}</span>
        .<br />
        Enter it below to complete your registration.
      </p>
      <TextInput type="verifyToken" heading="Token" hook={setVerifyToken} required={true}/>
      <OnClickBtn
        heading="Verify"
        type="submit"
        func={() => verifyreq(verifyToken, email)}
      />
      <OnClickBtn heading="Send Code Again" />
      <LinkButton heading="Back to Register" path="/register"/>
    </>
  );
};

export default Verify;
