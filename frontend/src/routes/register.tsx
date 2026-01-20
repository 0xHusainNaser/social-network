// import Cookies from "js-cookie";
import { useState } from "react";
import { registerReq } from "../api/auth";

type RegisterProps = {
  onBack?: () => void;
};

const Register = ({ onBack }: RegisterProps) => {
  // const cookie = Cookies.get()
  const [nickName, setNickName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <div className="border-2 p-6 rounded-xl text-3xl">
      <h2 className="mb-3">Register</h2>
      <hr />

      <label htmlFor="nickName">
        Nickname:
        <input
          type="text"
          id="nickName"
          value={nickName}
          onChange={(e) => setNickName(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
        />
      </label>
      <br />
      <label htmlFor="firstName">
        First Name:
        <input
          type="text"
          id="firstName"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
        />
      </label>
      <br />
      <label htmlFor="lastName">
        Last Name:
        <input
          type="text"
          id="lastName"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
        />
      </label>
      <br />
      <label htmlFor="dateOfBirth">
        Date of Birth:
        <input
          type="date"
          id="dateOfBirth"
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
        />
      </label>
      <br />
      <label htmlFor="email">
        Email:
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
        />
      </label>
      <br />
      <label htmlFor="password">
        Password:
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
        />
      </label>
      <br />
      <button
        className="mt-3 active:scale-95 hover:opacity-80 transition duration-300"
        onClick={() =>
          registerReq(
            nickName,
            firstName,
            lastName,
            dateOfBirth,
            email,
            password,
          )
        }
      >
        Create Account
      </button>

      <button
        onClick={onBack}
        className="mt-3 active:scale-95 hover:opacity-80 transition duration-300"
      >
        Back to Login
      </button>
    </div>
  );
};

export default Register;
