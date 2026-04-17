import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useLocation } from 'react-router-dom'

import { useAuth } from '../context/AuthContext.jsx'

const navLinkClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 font-medium transition ${
    isActive
      ? 'bg-slate-900 text-white shadow-sm'
      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
  }`

const Navbar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/75 backdrop-blur-xl">
      <nav className="mx-auto w-full max-w-5xl px-4 py-4 sm:px-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="font-display text-xl font-semibold text-slate-900">
            SkillBarter
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 md:hidden"
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        <div className={`${mobileOpen ? 'mt-4 flex' : 'hidden'} flex-col gap-3 text-sm md:mt-0 md:flex md:flex-row md:items-center md:justify-end md:gap-4`}>
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>

          {user ? (
            <>
              <span className="text-slate-600 md:mr-2">Hi, {user.name}</span>
              <NavLink to="/dashboard" className={navLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/match" className={navLinkClass}>
                Match
              </NavLink>
              <NavLink to="/requests" className={navLinkClass}>
                Requests
              </NavLink>
              <NavLink to="/users" className={navLinkClass}>
                Users
              </NavLink>
              <NavLink to="/profile" className={navLinkClass}>
                Profile
              </NavLink>
              <button
                onClick={handleLogout}
                type="button"
                className="w-fit rounded-lg bg-slate-900 px-3 py-2 font-medium text-white hover:bg-slate-700"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={navLinkClass}>
                Login
              </NavLink>
              <NavLink
                to="/signup"
                className={({ isActive }) =>
                  `w-fit rounded-lg px-3 py-2 font-medium transition ${
                    isActive
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-900 text-white hover:bg-slate-700'
                  }`
                }
              >
                Sign up
              </NavLink>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
