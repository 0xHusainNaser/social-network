// import Cookies from "js-cookie";
import { useState } from "react";
import { registerReq } from "../api/auth";

interface RegisterProps {
  onBack?: () => void;
};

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

  return (
    <div className="border-2 p-6 rounded-xl text-3xl">
      <h2 className="mb-3">Register</h2>
      <hr />
      <div className="flex items-center justify-between">
        <label htmlFor="username">
          Username <span className="text-red-600">*</span>:
        </label>
        <input
          type="text"
          id="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
          required
        />
      </div>
      <div className="flex items-center justify-between">
        <label htmlFor="nickName">Nickname:</label>
        <input
          type="text"
          id="nickName"
          value={nickName}
          onChange={(e) => setNickName(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
        />
      </div>
      <div className="flex items-center justify-between">
        <label htmlFor="firstName">
          First Name <span className="text-red-600">*</span>:
        </label>
        <input
          type="text"
          id="firstName"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
          required
        />
      </div>
      <div className="flex items-center justify-between">
        <label htmlFor="lastName">
          Last Name <span className="text-red-600">*</span>:
        </label>
        <input
          type="text"
          id="lastName"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
          required
        />
      </div>
      <div className="flex items-center justify-between">
        <label htmlFor="dateOfBirth">
          Date of Birth <span className="text-red-600">*</span>:
        </label>
        <input
          type="date"
          id="dateOfBirth"
          value={dateOfBirth}
          onChange={(e) => setDateOfBirth(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none proper-width"
          required
        />
      </div>
      <div className="flex items-center justify-between">
        <label htmlFor="gender">
          Gender <span className="text-red-600">*</span>:
        </label>
        <select
          name="gender"
          id="gender"
          value={gender}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none proper-width"
          onChange={(e) => {setGender(e.target.value)}}
          required
        >
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>
      </div>
      <div className="flex items-center justify-between">
        <label htmlFor="email">
          Email <span className="text-red-600">*</span>:
        </label>
        <input
          type="email"
          id="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
          required
        />
      </div>
      <div className="flex items-center justify-between">
        <label htmlFor="password">
          Password <span className="text-red-600">*</span>:
        </label>
        <input
          type="password"
          id="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="m-3 border-black border-3 bg-gray-300 text-gray-800 p-1 outline-none"
          required
          
        />
      </div>
      <button
        className="mt-3 mx-3 active:scale-95 hover:opacity-80 transition duration-300"
        onClick={() =>
          registerReq(
            username,
            nickName,
            firstName,
            lastName,
            dateOfBirth,
            gender,
            email,
            password,
          )
        }
      >
        Create Account
      </button>

      <button
        onClick={onBack}
        className="mt-3 mx-3 active:scale-95 hover:opacity-80 transition duration-300"
      >
        Back to Login
      </button>
    </div>
  );
};

export default Register;
