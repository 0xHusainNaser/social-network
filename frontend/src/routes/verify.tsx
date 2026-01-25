import { useEffect, useRef, useState } from "react";
import { resendReq, verifyReq } from "../api/verify";
import OnClickBtn from "../components/buttons/onClickButton";
import TextInput from "../components/inputs/textInput";
import LinkButton from "../components/buttons/linkButton";
import { Navigate, useSearchParams } from "react-router-dom";
import { StatusCodes } from "../api/statusCodes";
import FormError from "../components/formError";

const sendVerification = async (
  token: string,
  email: string,
  errorsHook: React.Dispatch<React.SetStateAction<string[]>>,
) => {
  console.log("sending");
  const data = await verifyReq(token, email);
  if (
    data["Verify"] &&
    data["Verify"] == "Email verified and account created"
  ) {
    errorsHook(["success"]);
  } else {
    errorsHook(["verifyToken"]);
  }
};

const requestCode = async (
  email: string,
  errorsHook: React.Dispatch<React.SetStateAction<string[]>>,
) => {
  console.log("requesting");
  const status = await resendReq(email);
  if (status === StatusCodes.OK) {
    errorsHook(["resent"]);
  } else {
    errorsHook(["unsent"]);
  }
};

// { Verify: "Email verified and account created" }

const Verify = () => {
  const [send, setSend] = useState(false);
  const [resend, setResend] = useState(false);
  const firstB = useRef(true);
  const firstA = useRef(true);

  const [emailParam] = useSearchParams();
  const [verifyToken, setVerifyToken] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (firstA.current) {
      firstA.current = false;
      return;
    }
    sendVerification(verifyToken, email, setErrors);
  }, [send]);

  useEffect(() => {
    if (firstB.current) {
      firstB.current = false;
      return;
    }
    requestCode(email, setErrors);
  }, [resend]);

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
      <FormError type="unsent" errors={errors} message="Couldn't Resend Email"/>
      <FormError type="resent" errors={errors} message="Email Resent" replaceClasses="text-xs border pb-0.5 border-green-600 text-green-600" />
      <TextInput
        type="verifyToken"
        heading="Token"
        hook={setVerifyToken}
        required={true}
        errors={errors}
      />
      <OnClickBtn heading="Verify" type="submit" func={() => setSend(!send)} />
      {/* what to do with this button? */}
      <OnClickBtn heading="Send Code Again" func={() => {setResend(!resend)}} />
      <LinkButton heading="Back to Register" path="/register" />
    </div>
  );
};

export default Verify;
