const FRIENDLY_ERRORS = {
  "Invalid Request Input":
    "The information you entered is invalid. Please check and try again.",
  "Invalid Request": "We couldn't process your request. Please try again.",
  "Invalid JSON": "Something went wrong with your request. Please try again.",
  "Method Not Allowed": "This action isn't allowed right now.",
  "Internal Server Error":
    "Something went wrong on our side. Please try again later.",
  "DB error has occurred":
    "We're having trouble reaching our server. Please try again later.",
  "Couldn't Find The Resource": "We couldn't find what you were looking for.",
  "Forbidden Operation": "You don't have permission to do this.",
  "Operation Blocked": "This action has been blocked.",
};

const toFriendly = (message) =>
  FRIENDLY_ERRORS[message] ||
  message ||
  "Something went wrong. Please try again.";

export const FormatError = (errorMsg) => {
  if (!errorMsg || typeof errorMsg !== "object") {
    return toFriendly("");
  }
  return Object.entries(errorMsg)
    .flatMap(([key, value]) => {
      const messages = Array.isArray(value) ? value : [value];
      return messages.map((message) =>
        message ? toFriendly(message) : toFriendly(key),
      );
    })
    .filter(Boolean)
    .join(" ");
};
