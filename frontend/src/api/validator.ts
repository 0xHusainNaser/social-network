export const IsValidUsername = (username: string) =>
  !username.includes(" ") && username.length >= 3 && username.length <= 20;

export const IsValidAge = (age: number) => {
  const n = Number(age);
  return Number.isInteger(n) && n >= 13 && n <= 100;
};

export const IsValidGender = (gender: string) =>
  gender === "male" || gender === "female";

export const IsValidName = (firstName: string) => {
  firstName = firstName.trim();

  return (
    firstName.length >= 3 &&
    firstName.length <= 20 &&
    /^[a-zA-Z]+$/.test(firstName)
  );
};

export const IsValidPassword = (password: string) => {
  let [minLen, hasUpper, hasLower, hasNum, hasSpecial] = [
    false,
    false,
    false,
    false,
    false,
  ];
  if (password.length >= 8) minLen = true;

  for (const ch of password) {
    if (/[A-Z]/.test(ch)) {
      hasUpper = true;
    } else if (/[a-z]/.test(ch)) {
      hasLower = true;
    } else if (/[0-9]/.test(ch)) {
      hasNum = true;
    } else if (/[^A-Za-z0-9]/.test(ch)) {
      hasSpecial = true;
    }
  }

  return minLen && hasUpper && hasLower && hasNum && hasSpecial;
};

export const IsValidEmail = (email: string) => {
  const regex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email);
};

export const isValidDate = (date: string): boolean => {
  const input = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    !isNaN(input.getTime()) &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    input < today
  );
};

export const isValidImage = (file: File | undefined) => {
  if (typeof file === "undefined") {
    console.log("UNDEF!!");
    
    return true;
  }
  const size = 2000000;
  if (file.size > size) {
    console.log(file.size);
    return false;
  }
  if (!["image/png", "image/jpeg", "image/gif"].includes(file.type)) {
    console.log(file.type , "- what?");
    
    return false;
  }
  const AType = file.type.split("/")
  const NType = file.name.split(".")
  const actualType = AType[AType.length-1];
  const nameType = NType[NType.length-1];
  console.log(actualType,"-", nameType, actualType === nameType);
  return actualType === nameType;
};

export const isValidBio = (bio:string) => {
  return bio.length <= 500
}