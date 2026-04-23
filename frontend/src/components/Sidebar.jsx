import { Link } from 'react-router-dom'
import HomeIcon from '../assets/icons/home.svg'
import './css/Sidebar.css'

export const Sidebar = () => {
  const links = [
    { to: '/', text: 'Home', icon: `${HomeIcon}` },
    { to: '/', text: 'Home', icon: `${HomeIcon}` },
    { to: '/', text: 'Home', icon: `${HomeIcon}` },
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
