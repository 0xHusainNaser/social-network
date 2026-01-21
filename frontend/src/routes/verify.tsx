import { useState } from "react";
import { verifyreq } from "../api/auth";

interface VerifyProps {
  email?: string;
  onVerify?: () => void;
}

const Verify = ({ email = "" }: VerifyProps) => {
  const [verifyToken, setVerifyToken] = useState("");
  return (
    <>
      <p>
        A verification code has been sent to <span>{email}</span>
        .<br />
        Enter it below to complete your registration.
      </p>
      <input
        id="verifyToken"
        type="text"
        placeholder="Verification code"
        onChange={(e) => setVerifyToken(e.target.value)}
      />
      <button type="submit" onClick={() => verifyreq(verifyToken, email)}>
        Verify
      </button>
      <button type="button">Send code again</button>
    </>
  );
};

export default Verify;
