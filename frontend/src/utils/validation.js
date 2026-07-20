export const isValidUsername = (username) => {
  if (username.includes(" ") || username.length < 3 || username.length > 20) {
    return false;
  }
  for (let i = 0; i < username.length; i++) {
    const char = username.charAt(i);
    if (!/[a-zA-Z]/.test(char)) {
      return false;
    }
  }
  return true;
};

export const isValidDateOfBirth = (dateOfBirth) => {
  const date = new Date(dateOfBirth);
  if (isNaN(date.getTime())) {
    console.log("date format error:", dateOfBirth);
    return false;
  }
  const [year, month, day] = dateOfBirth.split("-");
  if (
    date.getFullYear() !== Number(year) ||
    date.getMonth() + 1 !== Number(month) ||
    date.getDate() !== Number(day)
  ) {
    return false;
  }

  const today = new Date();
  const minDate = new Date(
    today.getFullYear() - 18,
    today.getMonth(),
    today.getDate()
  );
  return date <= minDate;
};

export const isValidGender = (gender) => {
  return gender === "male" || gender === "female";
};

export const isValidName = (name) => {
  name = name.trim();
  if (name.length < 3 || name.length > 20) {
    console.log("name error:", name);
    return false;
  }
  // Check if all characters are letters
  if (!/^[A-Za-z]+$/.test(name)) {
    console.log("name error:", name);
    return false;
  }
  return true;
};

export const isValidPassword = (password) => {
  if (password.length < 8) return false;

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNum = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>_\-\\[\]\/~`+=;]/.test(password);

  return hasUpper && hasLower && hasNum && hasSpecial;
};

export const isValidEmail = (email) => {
  const regex = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
  return regex.test(email);
};