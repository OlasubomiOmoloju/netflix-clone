import React, { useRef, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Navbar.css'
import logo from '../../assets/logo.png'
import search_icon from '../../assets/search_icon.svg'
import bell_icon from '../../assets/bell_icon.svg'
import profile_img from '../../assets/profile_img.png'
import caret_icon from '../../assets/caret_icon.svg'
import { logout } from '../../firebase'

const Navbar = () => {

  const navRef = useRef();
  const navigate = useNavigate();
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navLinks = [
    { label: 'Home', to: '/' },
    { label: 'TV Shows', to: '/search?q=tv%20shows' },
    { label: 'Movies', to: '/search?q=movies' },
    { label: 'New & Popular', to: '/search?q=new%20popular' },
    { label: 'My List', to: '/my-list' },
    { label: 'Browse by Languages', to: '/search?q=languages' },
  ]

useEffect(() => {
  const handleScroll = () => {
    if (!navRef.current) return
    if (window.scrollY >= 80) {
      navRef.current.classList.add('nav-dark')
    } else {
      navRef.current.classList.remove('nav-dark')
    }
  }

  window.addEventListener('scroll', handleScroll)
  return () => window.removeEventListener('scroll', handleScroll)
}, [])

  const handleSearchSubmit = event => {
    event.preventDefault()
    const query = searchQuery.trim()
    if (!query) return
    navigate(`/search?q=${encodeURIComponent(query)}`)
    setShowSearch(false)
  }

  return (
    <div ref={navRef} className='navbar'>
      <div className="navbar-left">
        <img src={logo} alt="Netflix clone logo" />
        <ul>
          {navLinks.map(link => (
            <li key={link.label}>
              <button
                type='button'
                className='nav-link'
                onClick={() => navigate(link.to)}
              >
                {link.label}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="navbar-right">
        <button
          className='search-icon-btn'
          type='button'
          aria-label='Open search'
          aria-expanded={showSearch}
          onClick={() => setShowSearch(prev => !prev)}
        >
          <img src={search_icon} alt="Search" className='icons' />
        </button>
        {showSearch && (
          <form className={`navbar-search ${showSearch ? 'open' : ''}`} onSubmit={handleSearchSubmit} role='search' aria-label='Movie search'>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search movies, shows...'
              aria-label='Search movies and shows'
              autoFocus
            />
          </form>
        )}
        <p>Children</p>
         <img src={bell_icon} alt="Notifications" className='icons' />
         <div className="navbar-profile">
          <img src={profile_img} alt="Profile" className='profile' />
          <img src={caret_icon} alt="Open profile menu" />
          <div className="dropdown">
            <p onClick={() => {logout()}}>Sign Out of Netflix</p>
          </div>
         </div>
      </div>
    </div>
  )
}

export default Navbar
