import "./css/Layout.css";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar.jsx";
import { useContext, useEffect, useState } from "react";
import { GlobalContext } from "./GlobalContext.jsx";
import WSocket from "../pages/WSocket.jsx";

export const Layout = ({ user, setUser }) => {
  const [unreadCount, setUnreadCount] = useState(0);
  useContext(GlobalContext);

  return (
    <div className="layout">
      <Sidebar
        unreadCount={unreadCount}
        user={user}
        setUser={setUser}
        setUnreadCount={setUnreadCount}
      />
      <div className="in-layout">
        <WSocket unreadCount={unreadCount} setUnreadCount={setUnreadCount} />
        <Outlet />
      </div>
    </div>
  );
};
