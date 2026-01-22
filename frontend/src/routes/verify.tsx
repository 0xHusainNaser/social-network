import { useState } from "react";
import { verifyreq } from "../api/auth";
import OnClickBtn from "../components/onClickButton";
import TextInput from "../components/textInput";

interface VerifyProps {
  email?: string;
  onVerify?: () => void;
  onBack?: () => void;
}

const Verify = ({ email = "", onBack }: VerifyProps) => {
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
      <OnClickBtn func={onBack} heading="Back to Register"/>
    </>
  );
};

export default Verify;
