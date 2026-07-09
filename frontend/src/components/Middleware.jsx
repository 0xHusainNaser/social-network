import React, { useEffect, useState } from "react";
import { API } from "../api/general";
import { useNavigate } from "react-router-dom";
import { Login } from "../pages/Login";
export const middleWareContext = React.createContext();

const Middleware = ({ children }) => {
  const navigate = useNavigate();
  const [permit, setPermit] = useState(false);
  const path = window.location.pathname;
  console.log();
  const Allowed = ["/login", "/login/intra", "/register"];

  useEffect(() => {
    if (Allowed.includes(path)) {
      setPermit(true);
      return;
    }
    const asyncEffect = async () => {
      try {
        const res = await API("/profile");
        setPermit(true);
      } catch {
        navigate("/login");
      }
    };
    asyncEffect();
  }, []);
  return (
    <middleWareContext.Provider value={{ permit, setPermit }}>
      {children}
    </middleWareContext.Provider>
  );
};

export default Middleware;
