import React, { useContext, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

export const GlobalContext = React.createContext();

const Global = ({ children }) => {
  // CurrentChat : .type{'direct' or 'group'} .id{userid or groupid} .messages{[] pending messages}
  const [currentChat, setCurrentChat] = useState({});
  const location = useLocation()
  const postId = useRef(0)
  const [ws, setWs] = useState({});
  useEffect(() => {
    const websocket = new WebSocket("http://localhost:9090/api/ws");
    setWs(websocket);
  }, []);

  // cleans the postId if intermediary dest was visited.
  useEffect(() => {
    if (location.pathname != "/" && !location.pathname.startsWith("/post/")) postId.current = 0
  }, [location.pathname])

  return (
    <GlobalContext.Provider value={{ currentChat, setCurrentChat, ws, postId }}>
      {children}
    </GlobalContext.Provider>
  );
};

export default Global;
