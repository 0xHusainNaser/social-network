// import Cookies from "js-cookie";
import { useState } from "react";
import { sendRegReq } from "../api/auth";
import TextInput from "../components/inputs/textInput";
import SelectInput from "../components/inputs/selectInput";
// import Verify from "./verify.tsx";
import ImageInput from "../components/inputs/imageInput.tsx";
import OnClickBtn from "../components/buttons/onClickButton.tsx";
import LinkButton from "../components/buttons/linkButton.tsx";
import { useNavigate } from "react-router-dom";
import TextAreaInput from "../components/inputs/textAreaInput.tsx";

const Register = () => {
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
  const [bio, setBio] = useState("");
  const navigate = useNavigate();

  const [errors, setErrors] = useState<string[]>([]);

  const genderItems = {
    Male: "male",
    Female: "female",
  };

  // const [showVerify, setShowVerify] = useState(false);

  // if (showVerify) {
  //   return (
  //     <Verify
  //       onVerify={() => setShowVerify(false)}
  //       email={email}
  //     />
  //   );
  // }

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
    bio: string,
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
      bio,
    );
    if (Array.isArray(errs)) {
      setErrors(errs);
    } else {
      if (Object.keys(errs).includes("error")) {
        setErrors(errs.error);
      } else {
        setErrors([]);
        navigate("/verify?email=" + email);
        // setShowVerify(true);
      }
    }
  };

  return (
    <form className="border-2 p-6 rounded-xl text-3xl form-proper-height max-w-159 m-8">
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

      <TextAreaInput type="bio" heading="Bio" hook={setBio} errors={errors} />

      <ImageInput
        type="image"
        heading="Avatar"
        hook={setImage}
        errors={errors}
      ></ImageInput>

      <OnClickBtn
        heading="Create Account"
        type="submit"
        func={(e) => {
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
            bio,
          );
        }}
      />
      <LinkButton heading="back to login" path="/login" />
    </form>
  );
};

export default Register;
