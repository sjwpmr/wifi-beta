import React from 'react'
import { NavLink } from 'react-router-dom'

const Header = () => {
  const linkBase =
    "flex flex-1 flex-col items-center gap-1 rounded-xl py-2 text-[11px] font-medium transition lg:flex-none lg:py-3";
  const linkActive = "bg-rose-50 text-rose-600";
  const linkIdle = "text-slate-400 hover:bg-slate-100 hover:text-slate-700";
  return (
    <header className='fixed inset-x-0 bottom-0 z-50 border-t border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:border-r lg:border-t-0'>
      <div className='flex h-full items-center px-2 lg:flex-col lg:items-stretch lg:px-3 lg:py-5'>
        <NavLink to="/map" className='mb-8 hidden flex-col items-center gap-1 lg:flex'>
          <div className='flex h-11 w-11 items-center justify-center rounded-xl bg-rose-600 text-white shadow-sm'>
            <svg viewBox="0 0 24 24" className='h-5 w-5' fill="currentColor"><path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" /></svg>
          </div>
          <div className='text-xs font-bold tracking-tight'>ER Spot</div>
        </NavLink>
        <nav className='flex w-full gap-1 lg:flex-col lg:gap-2'>
          <NavLink to="/map"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkIdle}`
            }
          >
            <span className='text-xl leading-none'>🗺️</span>
            Map
          </NavLink>
          <NavLink to="/favorites"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkIdle}`
            }
          >
            <span className='text-xl leading-none'>❤️</span>
            Favorites
          </NavLink>
          <NavLink to="/about"
            className={({ isActive }) =>
              `${linkBase} ${isActive ? linkActive : linkIdle}`
            }
          >
            <span className='text-xl leading-none'>ℹ️</span>
            About
          </NavLink>
        </nav>
      </div>
    </header>
  )
}

export default Header