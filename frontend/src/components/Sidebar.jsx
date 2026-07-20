import { Link, useLocation, useNavigate } from 'react-router-dom'

import homeFilledIcon from '../assets/icons/sidebar/home-filled.png'
import homeOutlineIcon from '../assets/icons/sidebar/home-outline.png'

import adminFilledIcon from '../assets/icons/sidebar/admin-filled.png'
import adminOutlineIcon from '../assets/icons/sidebar/admin-outline.png'

import notifyFilledIcon from '../assets/icons/sidebar/notify-filled.png'
import notifyOutlineIcon from '../assets/icons/sidebar/notify-outline.png'

import groupFilledIcon from '../assets/icons/sidebar/group-filled.png'
import groupOutlineIcon from '../assets/icons/sidebar/group-outline.png'

import { MessageSquare } from 'lucide-react';

import './css/Sidebar.css'
import { ImageFromBytes } from './ImageFromBytes'
import { useEffect, useRef, useState } from 'react'

import profileIcon from '../assets/icons/profile.svg'
import logoutSVG from '../assets/icons/logout.svg'
import dots from '../assets/icons/dots.svg'
import { API } from '../api/general.js'
import WSocket from '../pages/WSocket.jsx'

export const Sidebar = ({ user, setUser, unreadCount,setUnreadCount }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const logout = async () => {
    try {
      const res = await API('/logout', 'POST', { userId: user.ID })
      setUser(null)
      localStorage.removeItem('sidebar')
      localStorage.removeItem('dmTheme')

      console.log(res)
    } catch (error) {
      console.log(error)
    }
  }
  const [openMenu, setOpenMenu] = useState(false)
  const menuRef = useRef(null)
  const [isExpanded, setIsExpanded] = useState(
    localStorage.getItem('sidebar') === 'true' || false
  )

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpenMenu(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])
  useEffect(() => {
    const asyncEffect = async () => {
      try {
        const res = await API('/notifications')
        setUnreadCount(res.Notifications.received.filter((val) => !val.isRead).length)
      } catch (error) {
        console.error('Failed to fetch notifications:', error)
      }
    }
    asyncEffect()
    const interval = setInterval(asyncEffect, 30000)
    return () => clearInterval(interval)
  }, [setUnreadCount])

  const links = [
    {
      to: '/',
      text: 'Home',
      outline: `${homeOutlineIcon}`,
      filled: `${homeFilledIcon}`
    },
    { to: '/login', text: 'login', icon: `${homeOutlineIcon}` },
    { to: '/register', text: 'register', icon: `${homeOutlineIcon}` },
    {
      to: '/notifications',
      text: 'notifications',
      outline: `${notifyOutlineIcon}`,
      filled: `${notifyFilledIcon}`
    },
    { to: '/dms', text: 'Direct Messages', outline: `${<MessageSquare color="white" />}`, filled: `${<MessageSquare fill="white" />}` },
    {
      to: '/groups',
      text: 'Groups',
      outline: `${groupOutlineIcon}`,
      filled: `${groupFilledIcon}`
    }
  ]
  if (user?.Role !== 'user')
    links.push({
      to: '/admin',
      text: 'admin',
      outline: `${adminOutlineIcon}`,
      filled: `${adminFilledIcon}`
    })

  const filteredLinks = user
    ? links.filter((link) => link.to !== '/login' && link.to !== '/register')
    : links

    // console.log(location.pathname "/dms");
    

  return (
    <aside className={`sidebar ${isExpanded ? '' : 'collapsed'}`}>
      <nav className="sidebar-nav">
        <div className={isExpanded ? 'expanded' : 'collapsed'}>
          <Switch className="menuBurger" set={setIsExpanded} value={isExpanded} />
        </div>
        {filteredLinks.map((link) => {
          const isActive =
            location.pathname === link.to ||
            (location.pathname.startsWith(link.to) && link.to !== '/')
          return (
            <Link
              to={link.to}
              className={`sidebar-link ${isExpanded ? '' : 'collapsed'}  ${isActive ? 'active' : ''}`}
              key={link.to}
            >
              {link.to==='/dms'? <MessageSquare size={20} fill={isActive ? "white":"none"}/> : <img
                loading="lazy"
                src={isActive ? link.filled : link.outline}
                alt={`${link.text} icon`}
                className="sidebar-link-icon"
              />}

              <span
                className={`sidebar-link-text ${isExpanded ? '' : 'collapsed'}`}
              >
                {link.text}
              </span>
              {link.to === '/notifications' && unreadCount > 0 && (
                <span className={`notification-badge ${isExpanded ? '' : 'collapsed'}`}>
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          )
        })}
      </nav>
      {user && (
        <div
          className={`sidebar-user-wrapper ${isExpanded ? '' : 'collapsed'}`}
          ref={menuRef}
        >
          <div
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setOpenMenu(!openMenu)
            }}
            className={`sidebar-user ${isExpanded ? '' : 'collapsed'}`}
          >
            <div
              className={`sidebar-user-info ${isExpanded ? '' : 'collapsed'}`}
            >
              <div className="pfp-wrapper">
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
              </div>

              <div className={`main-info ${isExpanded ? '' : 'collapsed'}`}>
                <p>{user.Username}</p>
                <p>{user.Nickname}</p>
              </div>
            </div>
            <span>
              <img
                loading="lazy"
                src={dots}
                alt="Menu"
                className={`sidebar-user-dots ${isExpanded ? '' : 'collapsed'}`}
              />
            </span>
          </div>
          <div className={`sidebar-user-menu ${openMenu ? 'open' : ''}`}>
            <button
              onClick={() => {
                navigate('/profile')
              }}
              className="profile-btn"
            >
              <img loading="lazy" src={profileIcon} alt="Logout" />
              <span>Profile</span>
            </button>
            <button
              onClick={() => {
                logout()
                navigate('/login')
              }}
              className="logout-btn"
            >
              <img loading="lazy" src={logoutSVG} alt="Logout" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  )
}

import React from 'react'
import styled from 'styled-components'

const Switch = ({ set, value }) => {
  localStorage.setItem('sidebar', value)
  return (
    <StyledWrapper>
      <div className="sidebar-burger">
        <input
          type="checkbox"
          className="check"
          id="check"
          checked={value}
          onChange={() => set(!value)}
        />
        <label htmlFor="check" className="hamburger-button">
          <div className="line1" />
          <div className="line2" />
          <div className="line3" />
        </label>
      </div>
    </StyledWrapper>
  )
}

const StyledWrapper = styled.div`
  .check {
    display: none;
  }

  .hamburger-button {
    position: relative;
    display: inline-block;
    width: 70px;
    height: 50px;
    cursor: pointer;
  }

  .hamburger-button div {
    width: 70px;
    height: 10px;
    background-color: darkgray;
    border-radius: 3px;
    position: absolute;
    transition: 0.4s;
  }

  .line1 {
    top: 0;
  }

  .line2 {
    top: calc(40%);
  }

  .line3 {
    top: calc(80%);
  }

  .hamburger-button:hover div {
    width: 54.2857143%;
  }

  .hamburger-button:hover .line1 {
    transform: translate(31.5px, 12px) rotate(35deg);
    border-radius: 7px;
    border-top-right-radius: 10px;
    border-bottom-right-radius: 10px;
  }

  .hamburger-button:hover .line3 {
    transform: translate(31.5px, -12px) rotate(-35deg);
    border-radius: 7px;
    border-top-right-radius: 10px;
    border-bottom-right-radius: 10px;
  }

  .check:checked ~ .hamburger-button:hover .line1 {
    transform: translate(0, 12px) rotate(-35deg);
    border-radius: 7px;
    border-top-left-radius: 10px;
    border-bottom-left-radius: 10px;
  }

  .check:checked ~ .hamburger-button:hover .line3 {
    transform: translate(0, -12px) rotate(35deg);
    border-radius: 7px;
    border-top-left-radius: 10px;
    border-bottom-left-radius: 10px;
  }

  .check:checked ~ .hamburger-button:hover .line2 {
    margin-left: 32px;
  }
`

export default Switch
