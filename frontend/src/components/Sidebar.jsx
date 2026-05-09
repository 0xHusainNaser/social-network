import { Link, useLocation } from 'react-router-dom'
import HomeIcon from '../assets/icons/home.svg'
import NotifyIcon from '../assets/icons/notifications.svg'
import profileIcon from '../assets/icons/profile.svg'
import './css/Sidebar.css'
import { ImageFromBytes } from './ImageFromBytes'
import { useEffect, useRef, useState } from 'react'
import logoutSVG from '../assets/icons/logout.svg'
import dots from '../assets/icons/dots.svg'
import { API } from '../api/general.js'
import WSocket from '../pages/WSocket.jsx'

// ✅ Defined outside Sidebar so it's not recreated on every render
function TreeItem({ node, depth = 0, selected, onSelect, expanded, onToggle }) {
  const hasChildren = node.children && node.children.length > 0
  const isOpen = expanded.has(node.id)
  const isSelected = selected === node.id

  const handleClick = () => {
    if (hasChildren) onToggle(node.id)
    onSelect(node.id)
  }

  return (
    <li role="treeitem" aria-expanded={hasChildren ? isOpen : undefined} style={{ listStyle: 'none' }}>

      {/* Parent row — bold label + chevron on the right */}
      {hasChildren ? (
        <div
          onClick={handleClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            cursor: 'pointer',
            borderRadius: 8,
            fontWeight: 600,
            fontSize: 14,
            color: '#ffffff',
            userSelect: 'none',
          }}
        >
          <span>{node.label}</span>
          <span
            style={{
              fontSize: 12,
              transition: 'transform 0.2s',
              transform: isOpen ? 'rotate(0deg)' : 'rotate(-90deg)',
              color: '#aaaaaa',
            }}
          >
            ⌄
          </span>
        </div>
      ) : (
        /* Leaf row — left connector line + label */
        <div
          onClick={handleClick}
          style={{
            display: 'flex',
            alignItems: 'center',
            padding: '7px 12px 7px 24px',
            cursor: 'pointer',
            borderRadius: 8,
            fontSize: 14,
            fontWeight: isSelected ? 500 : 400,
            color: isSelected ? '#ffffff' : '#aaaaaa',
            backgroundColor: isSelected ? '#2a2a2a' : 'transparent',
            position: 'relative',
            userSelect: 'none',
            transition: 'background 0.15s, color 0.15s',
          }}
        >
          {/* Left connector dash */}
          <span
            style={{
              position: 'absolute',
              left: 12,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 8,
              height: 1,
              backgroundColor: '#555555',
            }}
          />
          {node.to ? (
            <Link
              to={node.to}
              style={{
                textDecoration: 'none',
                color: 'inherit',
                fontSize: 'inherit',
                fontWeight: 'inherit',
              }}
            >
              {node.label}
            </Link>
          ) : (
            <span>{node.label}</span>
          )}
        </div>
      )}

      {/* Children */}
      {hasChildren && isOpen && (
        <ul
          role="group"
          style={{
            listStyle: 'none',
            margin: 0,
            padding: '2px 0',
            borderLeft: '1px solid #333333',  // vertical line down the left
            marginLeft: 16,
          }}
        >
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
  )
}

// ✅ Also outside — no nested exports
const adminTree = [
  {
    id: 'admin',
    label: 'Admin Access',
    children: [
      { to: '/dashboard',        id: 'dashboard',        label: 'Dashboard' },
      { to: '/maintenance',      id: 'maintenance',      label: 'Maintenance' },
      { to: '/logs',             id: 'logs',             label: 'Logs' },
      { to: '/reports',          id: 'reports',          label: 'Reports' },
      { to: '/user-privileges',  id: 'user-privileges',  label: 'User Privileges' },
    ],
  },
]

export const Sidebar = ({ user, setUser }) => {
  const logout = async () => {
    try {
      const res = await API('/logout', 'POST', { userId: user.ID })
      setUser(null)
      console.log(res)
    } catch (error) {
      console.log(error)
    }
  }

  const [openMenu, setOpenMenu] = useState(false)
  const menuRef = useRef(null)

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
        setOpenMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const links = [
    { to: '/',              text: 'Home',          icon: HomeIcon },
    { to: '/login',         text: 'Login',         icon: HomeIcon },
    { to: '/register',      text: 'Register',      icon: HomeIcon },
    { to: '/notifications', text: 'Notifications', icon: NotifyIcon },
    { to: '/profile',       text: 'Profile',       icon: profileIcon },
    { to: '/post/1',        text: 'Post' },
    // ✅ '/admin' removed — the tree below handles admin navigation
  ]

  const filteredLinks = user
    ? links.filter((link) => link.to !== '/login' && link.to !== '/register')
    : links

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
          <ul
            role="tree"
            style={{ listStyle: 'none', margin: 0, padding: '4px 0' }}
          >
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
        <div className=".sidebar-user-wrapper" ref={menuRef}>
          <Link to="/profile" className="sidebar-user">
            <div className="sidebar-user-info">
              {user.HasAvatar ? (
                <ImageFromBytes bytes={user.avatar} className="main-pfp" />
              ) : (
                <img loading="lazy" className="main-pfp" src={user.avatar} alt="" />
              )}
              <div className="main-info">
                <p>{user.Username}</p>
                <p>{user.Nickname}</p>
              </div>
            </div>
            <span
              className="dots-container"
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                setOpenMenu(!openMenu)
              }}
            >
              <img loading="lazy" src={dots} alt="Menu" className="sidebar-user-dots" />
            </span>
          </Link>
          <div className={`sidebar-user-menu ${openMenu ? 'open' : ''}`}>
            <button onClick={logout} className="logout-btn">
              <img loading="lazy" src={logoutSVG} alt="Logout" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      <WSocket />
    </aside>
  )
}