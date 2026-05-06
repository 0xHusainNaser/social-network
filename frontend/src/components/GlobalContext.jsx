import React, { useContext, useEffect, useState } from "react";

export const GlobalContext = React.createContext();

const Global = ({ children }) => {
  // CurrentChat : .type{'direct' or 'group'} .id{userid or groupid} .messages{[] pending messages}
  const [currentChat, setCurrentChat] = useState({});
  const [ws, setWs] = useState({});
  useEffect(() => {
    const websocket = new WebSocket("http://localhost:9090/api/ws");
    setWs(websocket);
  }, []);

  return (
    <GlobalContext.Provider value={{ currentChat, setCurrentChat, ws }}>
      {children}
    </GlobalContext.Provider>
  );
};

export default Global;
