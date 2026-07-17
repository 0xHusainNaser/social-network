import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const GlobalContext = React.createContext();
export let GlobalNavigation

const Global = ({ children }) => {
  // CurrentChat : .type{'direct' or 'group'} .id{userid or groupId} .messages{[] pending messages}
  const [currentChat, setCurrentChat] = useState({});
  const [ws, setWs] = useState({});
  const navigate = useNavigate()
  useEffect(() => {
    const websocket = new WebSocket("http://localhost:9090/api/ws");
    setWs(websocket);
    GlobalNavigation = navigate
  }, []);

  return (
    <GlobalContext.Provider value={{ currentChat, setCurrentChat, ws }}>
      {children}
    </GlobalContext.Provider>
  );
};

export default Global;
