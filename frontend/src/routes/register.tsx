// import Cookies from "js-cookie";
import { useState } from "react";
import { sendRegReq } from "../api/auth";
import TextInput from "../components/textInput";
import SelectInput from "../components/selectInput";
import Verify from "./verify.tsx";
import ImageInput from "../components/imageInput.tsx";

interface RegisterProps {
  onBack?: () => void;
}

const Register = ({ onBack }: RegisterProps) => {
  // const cookie = Cookies.get()
  const [nickName, setNickName] = useState("");
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [gender, setGender] = useState("male");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState<File | undefined>(undefined);

  const [errors, setErrors] = useState<string[]>([]);

  const genderItems = {
    Male: "male",
    Female: "female",
  };

  const [showVerify, setShowVerify] = useState(false);

  if (showVerify) {
    return <Verify onVerify={() => setShowVerify(false)} email={email} />;
  }

  const send = async (
    username: string,
    nickName: string,
    firstName: string,
    lastName: string,
    dateOfBirth: string,
    gender: string,
    email: string,
    password: string,
    image: File | undefined,
  ) => {
    const errs = await sendRegReq(
      username,
      nickName,
      firstName,
      lastName,
      dateOfBirth,
      gender,
      email,
      password,
      image,
    );
    if (Array.isArray(errs)) {
      setErrors(errs);
    } else {
      if (Object.keys(errs).includes("error")) {
        setErrors(errs.error);
      } else {
        setErrors([]);
        setShowVerify(true);
      }
    }
  };

  return (
    <form className="border-2 p-6 rounded-xl text-3xl form-proper-height">
      <h2 className="mb-3">Register</h2>
      <hr />

      <TextInput
        type="username"
        heading="Username"
        hook={setUsername}
        errors={errors}
        required={true}
      ></TextInput>

      <TextInput
        type="nickName"
        heading="Nickname"
        hook={setNickName}
        errors={errors}
      ></TextInput>

      <TextInput
        type="firstName"
        heading="First Name"
        hook={setFirstName}
        errors={errors}
        required={true}
      ></TextInput>

      <TextInput
        type="lastName"
        heading="Last Name"
        hook={setLastName}
        errors={errors}
        required={true}
      ></TextInput>

      <TextInput
        type="dateOfBirth"
        heading="Date of Birth"
        hook={setDateOfBirth}
        errors={errors}
        required={true}
      ></TextInput>

      <SelectInput
        type="gender"
        heading="Gender"
        hook={setGender}
        errors={errors}
        items={genderItems}
        required={true}
      />

      <TextInput
        type="email"
        heading="Email"
        hook={setEmail}
        errors={errors}
        required={true}
      ></TextInput>

      <TextInput
        type="password"
        heading="Password"
        hook={setPassword}
        errors={errors}
        required={true}
      ></TextInput>

      <ImageInput type="image" heading="Avatar" hook={setImage} errors={errors}></ImageInput>

      <button
        className="mt-3 mx-3 active:scale-95 hover:opacity-80 transition duration-300"
        onClick={(e) => {
          e.preventDefault();
          send(
            username,
            nickName,
            firstName,
            lastName,
            dateOfBirth,
            gender,
            email,
            password,
            image,
          );
        }}
      >
        Create Account
      </button>

      <button
        onClick={onBack}
        className="mt-3 mx-3 active:scale-95 hover:opacity-80 transition duration-300"
      >
        Back to Login
      </button>
    </form>
  );
};

export default Register;
