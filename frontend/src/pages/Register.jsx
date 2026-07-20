import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  isValidUsername,
  isValidEmail,
  isValidPassword,
  isValidName,
  isValidDateOfBirth,
  isValidGender,
} from "../utils/validation";
import "./css/Register.css";
import defaultPfp from "../assets/images/default_pfp.jpg";
import intraLogo from "../assets/icons/intraLogo.png";
import { API, FormAPI } from "../api/general";
import { CheckCircle2, Circle, Eye, EyeOff } from "lucide-react";

const passwordCriteria = [
  {
    id: "length",
    label: "At least 8 characters",
    test: (password) => password.length >= 8,
  },
  {
    id: "uppercase",
    label: "At least 1 uppercase letter",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: "lowercase",
    label: "At least 1 lowercase letter",
    test: (password) => /[a-z]/.test(password),
  },
  {
    id: "number",
    label: "At least 1 number",
    test: (password) => /\d/.test(password),
  },
  {
    id: "special",
    label: "At least 1 special character",
    test: (password) => /[^A-Za-z0-9]/.test(password),
  },
];

const getPasswordFeedback = (password) => {
  const checks = passwordCriteria.map((criterion) => ({
    ...criterion,
    met: criterion.test(password),
  }));

  const metCount = checks.filter((check) => check.met).length;
  const hasInput = password.length > 0;

  let strengthLabel = "";
  let barPercent = 0;
  let barColor = "#64748b";

  if (!hasInput) {
    return { checks, strengthLabel, barPercent, barColor };
  }

  if (metCount <= 1) {
    strengthLabel = "Weak";
    barPercent = 20;
    barColor = "#ef4444";
  } else if (metCount <= 3) {
    strengthLabel = "Fair";
    barPercent = 50;
    barColor = "#f59e0b";
  } else if (metCount === 4) {
    strengthLabel = "Good";
    barPercent = 75;
    barColor = "#3b82f6";
  } else {
    strengthLabel = "Strong";
    barPercent = 100;
    barColor = "#22c55e";
  }

  return { checks, strengthLabel, barPercent, barColor };
};

export const Register = () => {
  const location = useLocation();
  const fromIntra = location.state?.fromIntra || false;
  const intra = location.state?.intra || {};
  const [isClicked, setIsClicked] = useState(false);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState({ field: "", msg: "" });
  const [data, setData] = useState({
    username: "",
    email: "",
    password: "",
    firstname: "",
    lastname: "",
    dateOfBirth: "",
    gender: "",
    nickname: "",
    bio: "",
    privacy: "public",
    avatar: "",
  });
  const [step, setSteps] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const passwordFeedback = getPasswordFeedback(data.password);

  const resetErrMsg = () => {
    setErrMsg({ field: "", msg: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);

    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      formData.append(key, data[key]);
    });

    try {
      if (fromIntra) {
        await API("/register/intra", "POST", {
          username: data.username,
        });
        navigate("/login/intra");
      } else {
        const response = await FormAPI("/register", formData);
        console.log("Registration successful:", response);

        navigate("/verify", {
          state: { email: data.email },
        });
      }
    } catch (error) {
      console.error(error);

      if (error.response?.data?.Register === "Invalid Request Input") {
        setErrMsg({
          field: "existUser",
          msg: "Email or Username is already in use",
        });
      }
    } finally {
      setLoading(false);
    }
  };
  const handleInputsChange = (e) => {
    const name = e.target.name;
    const value = name === "avatar" ? e.target.files[0] : e.target.value;
    setData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleNext = async (s) => {
    if (s === 1) {
      if (!isValidUsername(data.username)) {
        setErrMsg({
          field: "username",
          msg: "Username must be 3-20 characters long, contain only letters, and have no spaces",
        });
        return;
      }
      if (!isValidEmail(data.email)) {
        setErrMsg({
          field: "email",
          msg: "Please enter a valid email address",
        });
        return;
      }
      if (!fromIntra && !isValidPassword(data.password)) {
        setErrMsg({
          field: "password",
          msg: "Password must be at least 8 characters long and include uppercase, lowercase, number, and special character",
        });
        return;
      }
      const res = (
        await API("/register/check", "PUT", {
          username: data.username,
          email: data.email,
        })
      ).Register;

      if (!res.username && !res.email) {
        setErrMsg({
          field: "both",
          msg: "This username and email are already in use.",
        });
        return;
      }

      if (!res.username) {
        setErrMsg({
          field: "username",
          msg: "This username is already in use.",
        });
        return;
      }

      if (!res.email) {
        setErrMsg({
          field: "email",
          msg: "This email is already in use.",
        });
        return;
      }

      resetErrMsg();
      setSteps(s + 1);
    } else if (s === 2) {
      if (!isValidName(data.firstname)) {
        setErrMsg({
          field: "firstname",
          msg: "First name must be 3-20 characters long and contain only letters",
        });
        return;
      }
      if (!isValidName(data.lastname)) {
        setErrMsg({
          field: "lastname",
          msg: "Last name must be 3-20 characters long and contain only letters",
        });
        return;
      }
      if (!isValidDateOfBirth(data.dateOfBirth)) {
        setErrMsg({
          field: "dateOfBirth",
          msg: "Please enter a valid date of birth in the format YYYY-MM-DD",
        });
        return;
      }
      if (!isValidGender(data.gender)) {
        setErrMsg({ field: "gender", msg: "Please select a gender" });
        return;
      }
    }
    setSteps(s + 1);
    resetErrMsg();
  };

  const isStepValid = () => {
    if (step === 1) {
      return data.username && data.email && (fromIntra || data.password);
    }

    if (step === 2) {
      return data.firstname && data.lastname && data.dateOfBirth && data.gender;
    }

    if (step === 3) {
      return data.avatar || data.nickname || data.bio;
    }

    return false;
  };

  useEffect(() => {
    if (fromIntra && Object.keys(intra).length > 0) {
      setData((prev) => ({
        ...prev,
        email: intra.Email || "ali@gmail.com",
        firstname: intra.FirstName || "",
        lastname: intra.LastName || "",
        dateOfBirth: intra.DateOfBirth ? intra.DateOfBirth.split("T")[0] : "",
        gender: intra.Gender ? intra.Gender.toLowerCase() : "",
      }));
    }
  }, []);
  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();

      if (isStepValid()) {
        handleNext(step);
      }
    }
  };
  return (
    <div className="outerPage">
      <div className="register">
        <h2>Create an account</h2>
        <form
          action=""
          method="POST"
          onSubmit={handleSubmit}
          onKeyDown={handleKeyDown}
        >
          {step === 1 && (
            <div className="step1">
              <div className="input-group">
                <input
                  type="text"
                  name="username"
                  required
                  placeholder=" "
                  onChange={handleInputsChange}
                  // onBlur={isIdentifierTaken}
                  value={data.username}
                />
                <label htmlFor="username">Username</label>
              </div>
              {errMsg.field === "both" && <p className="error">{errMsg.msg}</p>}
              {errMsg.field === "username" && (
                <p className="error">{errMsg.msg}</p>
              )}

              <div className="input-group">
                <input
                  type="email"
                  name="email"
                  required
                  placeholder=" "
                  value={data.email}
                  onChange={handleInputsChange}
                  // onBlur={isIdentifierTaken}
                  readOnly={fromIntra}
                  className={fromIntra ? "input-readonly" : ""}
                />
                <label htmlFor="email">Email</label>
              </div>
              {errMsg.field === "email" && (
                <p className="error">{errMsg.msg}</p>
              )}

              {!fromIntra && (
                <>
                  <div className="input-group">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder=" "
                      value={data.password}
                      onChange={handleInputsChange}
                      autoComplete="new-password"
                    />

                    <label htmlFor="password">Password</label>

                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {data.password.length > 0 && (
                    <div
                      className="password-strength"
                      aria-live="polite"
                      role="status"
                    >
                      <div className="password-strength-header">
                        <span>Password strength</span>
                        <span className="password-strength-label">
                          {passwordFeedback.strengthLabel || "Start typing"}
                        </span>
                      </div>
                      <div
                        className="password-strength-meter"
                        aria-hidden="true"
                      >
                        <div
                          className="password-strength-fill"
                          style={{
                            width: `${passwordFeedback.barPercent}%`,
                            backgroundColor: passwordFeedback.barColor,
                          }}
                        />
                      </div>
                      <ul className="password-requirements">
                        {passwordFeedback.checks.map((check) => (
                          <li
                            key={check.id}
                            className={`password-requirement ${check.met ? "met" : ""}`}
                          >
                            {check.met ? (
                              <CheckCircle2 size={16} />
                            ) : (
                              <Circle size={16} />
                            )}
                            <span>{check.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {errMsg.field === "password" && (
                    <p className="error">{errMsg.msg}</p>
                  )}
                </>
              )}
            </div>
          )}
          {step === 2 && (
            <div className="step2">
              <div className="input-row">
                <div className="input-group">
                  <input
                    type="text"
                    name="firstname"
                    required
                    placeholder=" "
                    value={data.firstname}
                    onChange={handleInputsChange}
                    readOnly={fromIntra}
                    className={fromIntra ? "input-readonly" : ""}
                  />
                  <label htmlFor="firstname">First Name</label>
                </div>
                <div className="input-group">
                  <input
                    type="text"
                    name="lastname"
                    required
                    placeholder=" "
                    value={data.lastname}
                    onChange={handleInputsChange}
                    readOnly={fromIntra}
                    className={fromIntra ? "input-readonly" : ""}
                  />
                  <label htmlFor="lastname">Last Name</label>
                </div>
              </div>
              {(errMsg.field === "firstname" ||
                errMsg.field === "lastname") && (
                <p className="error">{errMsg.msg}</p>
              )}

              <div className="input-group">
                <input
                  type="date"
                  name="dateOfBirth"
                  required
                  placeholder=" "
                  value={data.dateOfBirth}
                  onChange={handleInputsChange}
                  readOnly={fromIntra}
                  className={fromIntra ? "input-readonly" : ""}
                />
                <label htmlFor="dateOfBirth">Date of Birth</label>
                {errMsg.field === "dateOfBirth" && (
                  <p className="error">{errMsg.msg}</p>
                )}
              </div>

              <div
                className={`gender-group ${fromIntra ? "input-readonly" : ""}`}
              >
                <span className="gender-label">Gender</span>
                <label className="gender-option">
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    required
                    checked={data.gender === "male"}
                    onChange={handleInputsChange}
                    disabled={fromIntra}
                  />
                  Male
                </label>
                <label className="gender-option">
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    checked={data.gender === "female"}
                    onChange={handleInputsChange}
                    disabled={fromIntra}
                  />
                  Female
                </label>
              </div>
              {errMsg.field === "gender" && (
                <p className="error">{errMsg.msg}</p>
              )}
            </div>
          )}
          {!fromIntra && step === 3 && (
            <div className="step3">
              {/* Avatar */}
              {loading && (
                <div
                  className="loading-overlay"
                  role="status"
                  aria-live="polite"
                >
                  <div className="loading-spinner" />
                  <span className="loading-text">Please wait…</span>
                </div>
              )}
              <div className="avatar-input">
                <label htmlFor="avatar-upload">
                  <img
                    loading="lazy"
                    src={
                      data.avatar
                        ? URL.createObjectURL(data.avatar)
                        : defaultPfp
                    }
                    alt="Avatar"
                    className="avatar-img"
                  />
                  <span className="avatar-overlay">Change</span>
                </label>
                <input
                  type="file"
                  id="avatar-upload"
                  name="avatar"
                  accept="image/*"
                  onChange={handleInputsChange}
                  style={{ display: "none" }}
                />
              </div>
              {/* Nickname */}
              <div className="input-group">
                <input
                  type="text"
                  name="nickname"
                  placeholder=" "
                  value={data.nickname}
                  onChange={handleInputsChange}
                />
                <label htmlFor="nickname">Nickname</label>
              </div>
              {/* Bio */}
              <div className="input-group">
                <input
                  type="text"
                  name="bio"
                  placeholder=" "
                  value={data.bio}
                  onChange={handleInputsChange}
                />
                <label htmlFor="bio">Bio</label>
              </div>
              {/* Privacy */}
              <div className="privacy-radio-group">
                <label
                  className={`privacy-option${data.privacy === "public" ? " selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="privacy"
                    value="public"
                    checked={data.privacy === "public"}
                    onChange={handleInputsChange}
                  />
                  Public
                </label>
                <label
                  className={`privacy-option${data.privacy === "private" ? " selected" : ""}`}
                >
                  <input
                    type="radio"
                    name="privacy"
                    value="private"
                    checked={data.privacy === "private"}
                    onChange={handleInputsChange}
                  />
                  Private
                </label>
              </div>
            </div>
          )}
          {errMsg.field === "existUser" && (
            <p className="error">{errMsg.msg}</p>
          )}
          <div className="buttons">
            {step === 1 && (
              <>
                <p>
                  Already have an account? {""}
                  <Link to="/login" className="register-link">
                    Login
                  </Link>
                </p>
              </>
            )}
            {step > 1 && (
              <button
                type="button"
                onClick={() => {
                  setSteps(step - 1);
                  resetErrMsg();
                }}
              >
                Back
              </button>
            )}
            {((fromIntra && step < 2) || (!fromIntra && step < 3)) && (
              <>
                <button
                  type="button"
                  onClick={() => handleNext(step)}
                  disabled={!isStepValid()}
                >
                  Continue
                </button>
              </>
            )}
            {((fromIntra && step === 2) || step === 3) && (
              <button
                type="submit"
                style={{ cursor: loading ? "wait" : "default" }}
                disabled={loading}
              >
                {loading ? "Registering..." : "Register"}
              </button>
            )}
          </div>
          {step === 1 && !fromIntra && (
            <button
              className="loginIntra"
              type="button"
              onClick={() => navigate("/login/intra")}
            >
              <p>Continue with Intra</p>
              <img
                loading="lazy"
                className="intraLogo"
                src={intraLogo}
                alt="Intra Logo"
              />
            </button>
          )}
        </form>
      </div>
    </div>
  );
};
