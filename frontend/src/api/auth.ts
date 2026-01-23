import {
  isValidBio,
  isValidDate,
  IsValidEmail,
  IsValidGender,
  isValidImage,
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
  image: File | undefined,
  bio: string
) => {
  const validators: Record<string, boolean> = {
    username: IsValidUsername(username),
    nickName: nickName === "" ? true : IsValidName(nickName),
    firstName: IsValidName(firstName),
    lastName: IsValidName(lastName),
    dateOfBirth: isValidDate(dateOfBirth),
    gender: IsValidGender(gender),
    email: IsValidEmail(email),
    password: IsValidPassword(password),
    image: isValidImage(image),
    bio: isValidBio(bio)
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
  image: File | undefined,
  bio: string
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
    image,
    bio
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
        image,
        bio,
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
  image: File | undefined,
  bio: string
) => {
  // we have to add also (avatar,About me)
  [username, nickName, firstName, lastName, email] = [
    username,
    nickName,
    firstName,
    lastName,
    email,
  ].map((item) => item.trim().toLowerCase());
  const body = {
    username,
    nickName,
    firstName,
    lastName,
    dateOfBirth,
    gender,
    password,
    email,
    image,
    bio,
  };

  
  console.log("sent", body);
  const res = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    credentials: "include",
  });
  
  if (image) {
    console.log("THE OUTPUT OF IMAGE -",await imageReq(image, username, "profile"));
  }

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

const imageReq = async (image:File, username:string, type:string) => {
  const imageData = new FormData();
  imageData.append("username", username);
  imageData.append("type", type);
  imageData.append("image", image);
  console.log("sent", imageData);

  const res = await fetch("/api/image", {
    method: "POST",
    body: imageData,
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
}

export const verifyreq = async (token: string, email: string) => {
  const res = await fetch("/api/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, token }),
    credentials: "include",
  });
  try {
    const data = await res.json();
    console.log("verifyRes:", data);
    return data
  } catch {
    
  }
};
