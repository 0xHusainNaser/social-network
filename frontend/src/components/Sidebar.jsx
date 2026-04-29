import { Link } from 'react-router-dom'
import HomeIcon from '../assets/icons/home.svg'
import NotifyIcon from '../assets/icons/notifications.svg'
import profileIcon from '../assets/icons/profile.svg'
import './css/Sidebar.css'

export const Sidebar = () => {
  const links = [
    { to: '/', text: 'Home', icon: `${HomeIcon}` },
    { to: '/login', text: 'login', icon: `${HomeIcon}` },
    { to: '/register', text: 'register', icon: `${HomeIcon}` },
    { to: '/notifications', text: 'notifications', icon: `${NotifyIcon}` },
    { to: '/profile', text: 'Profile', icon: `${profileIcon}` },
    // Add more links here
  ]

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {links.map((link) => (
          <Link to={link.to} className="sidebar-link" key={link.to}>
            <img
              src={link.icon}
              alt={`${link.text} icon`}
              className="sidebar-link-icon"
            />
            <span className="sidebar-link-text">{link.text}</span>
          </Link>
        ))}
      </nav>
    </aside>
  )
}
