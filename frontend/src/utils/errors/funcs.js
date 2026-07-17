export const FormatError = (errorMsg) => {
  if (!errorMsg || typeof errorMsg !== "object") {
    return "Something went wrong";
  }
  return Object.entries(errorMsg)
    .flatMap(([key, value]) => {
      const messages = Array.isArray(value) ? value : [value];
      return messages.map((message) => (message ? `${message}` : key));
    })
    .filter(Boolean)
    .join(". ");
};
