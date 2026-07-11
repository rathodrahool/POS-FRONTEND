import { useLocation, NavLink, useNavigate } from 'react-router-dom'

/**
 * TopBar — Renders screen-specific headers.
 * - Route `/pos`: Renders branding logo.
 * - Other Routes: Renders tabs ORDERS, TABLES, MENU, REPORTS.
 */
export function TopBar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const isPosPage = pathname === '/pos'
  const isReportsPage = pathname === '/reports'

  if (isReportsPage) {
    return (
      <header className="bg-black text-white flex justify-between items-center w-full px-4 h-16 border-b-2 border-black fixed top-0 left-0 z-50 select-none">
        <div className="font-extrabold text-xl tracking-tight uppercase">
          SALES
        </div>
        <button
          onClick={() => navigate('/tables')}
          className="font-bold text-xs text-white border-2 border-white px-4 py-2 hover:bg-white hover:text-black transition-none uppercase tracking-widest cursor-pointer bg-transparent outline-none rounded-none"
        >
          BACK TO TABLES
        </button>
      </header>
    )
  }

  if (isPosPage) {
    return (
      <header className="bg-black flex justify-between items-center w-full px-4 h-16 border-b-2 border-black fixed top-0 left-0 z-50 text-white select-none">
        <div className="flex items-center gap-6 h-full">
          <span 
            onClick={() => navigate('/tables')}
            className="font-black text-2xl text-[#f83900] tracking-tight cursor-pointer hover:opacity-80 active:scale-95"
          >
            POS
          </span>
        </div>
      </header>
    )
  }

  // General Portal Header (h8.html style)
  return (
    <header className="bg-white text-black fixed top-0 left-0 w-full z-50 flex items-stretch h-16 border-b-2 border-black">
      <div 
        onClick={() => navigate('/tables')}
        className="flex items-center px-6 border-r-2 border-black cursor-pointer hover:bg-gray-100"
      >
        <span className="font-extrabold text-xl tracking-tight uppercase">
          POS
        </span>
      </div>
      <nav className="flex-1 flex items-stretch overflow-x-auto">
        <NavLink
          to="/pos"
          className={({ isActive }) =>
            `border-r-2 border-black px-6 py-2 hover:bg-black hover:text-white flex items-center font-bold tracking-wider transition-none ${
              isActive ? 'bg-black text-white' : 'bg-white text-black'
            }`
          }
        >
          ORDERS
        </NavLink>
        <NavLink
          to="/tables"
          className={({ isActive }) =>
            `border-r-2 border-black px-6 py-2 hover:bg-black hover:text-white flex items-center font-bold tracking-wider transition-none ${
              isActive ? 'bg-black text-white' : 'bg-white text-black'
            }`
          }
        >
          TABLES
        </NavLink>
        <NavLink
          to="/menu"
          className={({ isActive }) =>
            `border-r-2 border-black px-6 py-2 hover:bg-black hover:text-white flex items-center font-bold tracking-wider transition-none ${
              isActive ? 'bg-black text-white' : 'bg-white text-black'
            }`
          }
        >
          MENU
        </NavLink>
        <NavLink
          to="/reports"
          className={({ isActive }) =>
            `border-r-2 border-black px-6 py-2 hover:bg-black hover:text-white flex items-center font-bold tracking-wider transition-none ${
              isActive ? 'bg-black text-white' : 'bg-white text-black'
            }`
          }
        >
          REPORTS
        </NavLink>
      </nav>

    </header>
  )
}
