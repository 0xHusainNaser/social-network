import { Link, useNavigate } from "react-router-dom";
import HomeIcon from "../assets/icons/home.svg";
import NotifyIcon from "../assets/icons/notifications.svg";
import profileIcon from "../assets/icons/profile.svg";
import "./css/Sidebar.css";
import { ImageFromBytes } from "./ImageFromBytes";
import { useEffect, useRef, useState } from "react";

import logoutSVG from "../assets/icons/logout.svg";
import dots from "../assets/icons/dots.svg";
import { API } from "../api/general.js";
import WSocket from "../pages/WSocket.jsx";

export const Sidebar = ({ user, setUser }) => {
  const navigate = useNavigate();
  const logout = async () => {
    try {
      const res = await API("/logout", "POST", { userId: user.ID });
      setUser(null);
      console.log(res);
    } catch (error) {
      console.log(error);
    }
  };
  const [openMenu, setOpenMenu] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const links = [
    { to: "/", text: "Home", icon: `${HomeIcon}` },
    { to: "/login", text: "login", icon: `${HomeIcon}` },
    { to: "/register", text: "register", icon: `${HomeIcon}` },
    { to: "/notifications", text: "notifications", icon: `${NotifyIcon}` },
    { to: "/dms", text: "Direct Messages" },
    { to: "/groups", text: "Groups" },
    { to: "/profile", text: "Profile", icon: `${profileIcon}` },
    // Add more links here
  ];
  if (user?.Role !== "user") links.push({ to: "/admin", text: "admin" });

  const filteredLinks = user
    ? links.filter((link) => link.to !== "/login" && link.to !== "/register")
    : links;

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav"> 
        {filteredLinks.map((link) => (
          <Link to={link.to} className="sidebar-link" key={link.to}>
            <img
              loading="lazy"
              src={link.icon}
              alt={`${link.text} icon`}
              className="sidebar-link-icon"
            />
            <span className="sidebar-link-text">{link.text}</span>
          </Link>
        ))}
      </nav>
      {user && (
        <div className=".sidebar-user-wrapper" ref={menuRef}>
          <Link to="/profile" className="sidebar-user">
            <div className="sidebar-user-info">
              {user.HasAvatar ? (
                <ImageFromBytes bytes={user.avatar} cName="main-pfp" />
              ) : (
                <img
                  loading="lazy"
                  className="main-pfp"
                  src={user.avatar}
                  alt=""
                />
              )}

              <div className="main-info">
                <p>{user.Username}</p>
                <p>{user.Nickname}</p>
              </div>
            </div>
            <span
              className="dots-container"
              onClick={(e) => {
                e.preventDefault(); // stops Link navigation
                e.stopPropagation(); // stops bubbling
                setOpenMenu(!openMenu);
              }}
            >
              <img
                loading="lazy"
                src={dots}
                alt="Menu"
                className="sidebar-user-dots"
              />
            </span>
          </Link>
          <div className={`sidebar-user-menu ${openMenu ? "open" : ""}`}>
            <button
              onClick={() => {
                logout();
                navigate("/login")
              }}
              className="logout-btn"
            >
              <img loading="lazy" src={logoutSVG} alt="Logout" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
      <WSocket />
    </aside>
  );
};
