import { createContext, useContext, useState, useEffect } from "react";
import { setErrorHandler } from "../utils/errors/errorService";
import "./css/Error.css";

const ErrorContext = createContext();

export const ErrorProvider = ({ children }) => {
  const [error, setError] = useState("");

  const showError = (message) => {
    setError(message);

    setTimeout(() => {
      setError("");
    }, 3000);
  };

  useEffect(() => {
    setErrorHandler(showError);
  }, []);

  return (
    <ErrorContext.Provider value={{ showError }}>
      {children}

      {error && <div className="error-toast">{error}</div>}
    </ErrorContext.Provider>
  );
};

export const useError = () => useContext(ErrorContext);
