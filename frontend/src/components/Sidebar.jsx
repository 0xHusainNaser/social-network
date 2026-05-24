import { Link, useNavigate, useLocation } from "react-router-dom";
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

// ✅ Defined outside Sidebar so it's not recreated on every render
function TreeItem({ node, depth = 0, selected, onSelect, expanded, onToggle }) {
  const hasChildren = node.children && node.children.length > 0;
  const isOpen = expanded.has(node.id);
  const isSelected = selected === node.id;

  const handleClick = () => {
    if (hasChildren) onToggle(node.id);
    onSelect(node.id);
  };

  return (
    <li
      className="sidebar-treeItem"
      role="treeitem"
      aria-expanded={hasChildren ? isOpen : undefined}
    >
      {/* Parent row — bold label + chevron on the right */}
      {hasChildren ? (
        <div className="sidebar-treeItem-boldTxt" onClick={handleClick}>
          <span>{node.label}</span>
          <span className={`sidebar-treeItem-icon ${isOpen ? "open" : ""}`}>
            ⌄
          </span>
        </div>
      ) : (
        /* Leaf row — left connector line + label */
        <div
          className={`sidebar-treeLeft-connectorLine ${isSelected ? "selected" : ""}`}
          onClick={handleClick}
        >
          {/* Left connector dash */}
          <span className="sidebar-treeLeft-leftDash" />
          {node.to ? (
            <Link className="sidebar-treeLeft-link" to={node.to}>
              {node.label}
            </Link>
          ) : (
            <span>{node.label}</span>
          )}
        </div>
      )}

      {/* Children */}
      {hasChildren && isOpen && (
        <ul className="sidebar-treeGroup" role="group">
          {node.children.map((child) => (
            <TreeItem
              key={child.id}
              node={child}
              depth={depth + 1}
              selected={selected}
              onSelect={onSelect}
              expanded={expanded}
              onToggle={onToggle}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

// ✅ Also outside — no nested exports
const adminTree = [
  {
    id: "admin",
    label: "Admin Access",
    children: [
      { to: "/dashboard", id: "dashboard", label: "Dashboard" },
      { to: "/maintenance", id: "maintenance", label: "Maintenance" },
      { to: "/logs", id: "logs", label: "Logs" },
      { to: "/reports", id: "reports", label: "Reports" },
      {
        to: "/user-privileges",
        id: "user-privileges",
        label: "User Privileges",
      },
    ],
  },
];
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
  
  // ✅ Tree state lives here in Sidebar
  const [treeSelected, setTreeSelected] = useState(null)
  const [treeExpanded, setTreeExpanded] = useState(new Set())

  const handleToggle = (id) => {
    setTreeExpanded((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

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
    { to: "/groups", text: "Groups" },
    { to: "/profile", text: "Profile", icon: `${profileIcon}` },
    { to: "/post/1", text: "Post" },
    { to: "/admin", text: "admin" },
    // Add more links here
  ];

  const filteredLinks = user
    ? links.filter((link) => link.to !== "/login" && link.to !== "/register")
    : links;

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {filteredLinks.map((link) => (
          <Link to={link.to} className="sidebar-link" key={link.to}>
            {link.icon && (
              <img
                loading="lazy"
                src={link.icon}
                alt={`${link.text} icon`}
                className="sidebar-link-icon"
              />
            )}
            <span className="sidebar-link-text">{link.text}</span>
          </Link>
        ))}

        {/* ✅ Admin tree — only shown when user is logged in */}
        {user && (
          <ul className="sidebar-adminTree" role="tree">
            {adminTree.map((node) => (
              <TreeItem
                key={node.id}
                node={node}
                selected={treeSelected}
                onSelect={setTreeSelected}
                expanded={treeExpanded}
                onToggle={handleToggle}
              />
            ))}
          </ul>
        )}
      </nav>

      {user && (
        <div className="sidebar-user-wrapper" ref={menuRef}>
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
                navigate("/login");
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
