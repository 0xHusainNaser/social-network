const STATUS_ERRORS = {
  400: "The information you entered is invalid. Please check and try again.",
  401: "Your session has expired. Please sign in again.",
  403: "You don't have permission to do this.",
  404: "We couldn't find what you were looking for.",
  405: "This action isn't allowed right now.",
  409: "This already exists. Try something different.",
  429: "Too many requests. Please wait a moment and try again.",
  500: "Something went wrong on our side. Please try again later.",
  503: "The server is under maintenance. Please try again soon.",
};

export const FormatError = (errorMsg, status) => {
  if (status && STATUS_ERRORS[status]) {
    return STATUS_ERRORS[status];
  }

  if (errorMsg && typeof errorMsg === "object") {
    const messages = Object.values(errorMsg)
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .filter(Boolean);
    if (messages.length) {
      return messages.join(" ");
    }
  }

  return "Something went wrong. Please try again.";
};
