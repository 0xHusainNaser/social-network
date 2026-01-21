import {
  isValidDate,
  IsValidEmail,
  IsValidGender,
  IsValidName,
  IsValidPassword,
  IsValidUsername,
} from "./validator";

export const loginReq = async (username: string, password: string) => {
  const body = { username, password };

  // request made
  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "include",
  });

  // requested data
  const data = await res.json();
  console.log("loginRes:", data);
  return data;
};

export const validateReq = (
  username: string,
  nickName: string,
  firstName: string,
  lastName: string,
  dateOfBirth: string,
  gender: string,
  email: string,
  password: string,
) => {
  const validators: Record<string, boolean> = {
    username: IsValidUsername(username),
    nickName: nickName === "" ? true : IsValidName(nickName),
    firstName: IsValidName(firstName),
    lastName: IsValidName(lastName),
    dateOfBirth: true, // isValidDate(dateOfBirth), //! FIX THIS
    gender: IsValidGender(gender),
    email: IsValidEmail(email),
    password: IsValidPassword(password),
  };
  for (const k of Object.keys(validators)) {
    if (validators[k]) {
      delete validators[k];
    }
  }
  return Object.keys(validators);
};

export const sendRegReq = async (
  username: string,
  nickName: string,
  firstName: string,
  lastName: string,
  dateOfBirth: string,
  gender: string,
  email: string,
  password: string,
) => {
  const validators = validateReq(
    username,
    nickName,
    firstName,
    lastName,
    dateOfBirth,
    gender,
    email,
    password,
  );
  return validators.length > 0
    ? validators
    : registerReq(
        username,
        nickName,
        firstName,
        lastName,
        dateOfBirth,
        gender,
        email,
        password,
      );
};

export const registerReq = async (
  username: string,
  nickName: string,
  firstName: string,
  lastName: string,
  dateOfBirth: string,
  gender: string,
  email: string,
  password: string,
) => {
  // we have to add also (avatar,About me)
  [username, nickName, firstName, lastName, email] = [
    username,
    nickName,
    firstName,
    lastName,
    email,
  ].map((item) => item.trim());
  const body = {
    username,
    nickName,
    firstName,
    lastName,
    dateOfBirth,
    gender,
    password,
    email,
  };
  console.log("sent", body);
  const res = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "include",
  });

  if (!res.ok) {
    console.log("failed request -", res.status);
  }
  try {
    const data = await res.json();
    console.log("registerRes:", data);

    return data;
  } catch {
    return { reg: "ok" };
    // throw new Error("failed at registerReq - /frontend/src/api/auth");
  }
};

export const verifyreq = async (token: string, email: string) => {
  const res = await fetch("/api/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, token }),
    credentials: "include",
  });

  const data = await res.json();
  console.log("verifyRes:", data);
};
