import { NavLink, useNavigate } from 'react-router-dom'

/**
 * TopBar — Renders screen-specific headers.
 * - Renders branding POS logo on left and tabs ORDERS, TABLES, MENU, REPORTS aligned right.
 */
export function TopBar() {
  const navigate = useNavigate()

  // General Portal Header with tabs aligned to the right, and no system status
  return (
    <header className="bg-white text-black fixed top-0 left-0 w-full z-50 flex items-stretch h-16 border-b-2 border-black select-none">
      <div 
        onClick={() => navigate('/tables')}
        className="flex items-center px-3 md:px-6 border-r-2 border-black cursor-pointer hover:bg-gray-100"
      >
        <span className="font-extrabold text-base md:text-xl tracking-tight uppercase">
          POS
        </span>
      </div>

      {/* Spacer to push tabs to the right */}
      <div className="flex-1" />

      <nav className="flex items-stretch border-l-2 border-black">
        <NavLink
          to="/pos"
          className={({ isActive }) =>
            `border-r-2 border-black px-3 md:px-6 py-2 flex items-center font-bold text-[10px] md:text-xs tracking-wider transition-none ${
              isActive ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-100'
            }`
          }
        >
          ORDERS
        </NavLink>
        <NavLink
          to="/tables"
          className={({ isActive }) =>
            `border-r-2 border-black px-3 md:px-6 py-2 flex items-center font-bold text-[10px] md:text-xs tracking-wider transition-none ${
              isActive ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-100'
            }`
          }
        >
          TABLES
        </NavLink>
        <NavLink
          to="/menu"
          className={({ isActive }) =>
            `border-r-2 border-black px-3 md:px-6 py-2 flex items-center font-bold text-[10px] md:text-xs tracking-wider transition-none ${
              isActive ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-100'
            }`
          }
        >
          MENU
        </NavLink>
        <NavLink
          to="/reports"
          className={({ isActive }) =>
            `border-r-2 border-black px-3 md:px-6 py-2 flex items-center font-bold text-[10px] md:text-xs tracking-wider transition-none ${
              isActive ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-100'
            }`
          }
        >
          REPORTS
        </NavLink>
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `px-3 md:px-6 py-2 flex items-center font-bold text-[10px] md:text-xs tracking-wider transition-none ${
              isActive ? 'bg-black text-white' : 'bg-white text-black hover:bg-gray-100'
            }`
          }
        >
          SETTINGS
        </NavLink>
      </nav>
    </header>
  )
}


