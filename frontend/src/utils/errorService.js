let showErrorFn = null;

export const setErrorHandler = (fn) => {
  showErrorFn = fn;
};

export const showError = (message) => {
  if (showErrorFn) {
    showErrorFn(message);
  } else {
    console.error(message);
  }
};
