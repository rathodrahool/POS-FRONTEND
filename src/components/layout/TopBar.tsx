import { useLocation, NavLink, useNavigate } from 'react-router-dom'
import { useCartStore } from '@/features/pos/store/cart.store'
import { OrderType } from '@/types/common.types'

/**
 * TopBar — Renders screen-specific headers.
 * - Route `/pos`: Renders h1.html style header (Order Types + Table Input + icons).
 * - Other Routes: Renders h8.html style header (POS-TERMINAL-V1 + tabs ORDERS, TABLES, MENU, REPORTS + LOGOUT).
 */
export function TopBar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { orderType, setOrderType, tableId, setTableId } = useCartStore()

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
            RAPID-POS
          </span>
          <nav className="flex items-stretch h-full py-2 bg-black gap-2">
            {(['DINE_IN', 'TAKEAWAY', 'DELIVERY'] as OrderType[]).map((type) => (
              <button
                key={type}
                onClick={() => setOrderType(type)}
                className={`font-bold px-4 py-1 hover:bg-[#858383] hover:text-[#1c1b1b] transition-none border-2 flex items-center justify-center cursor-pointer ${
                  orderType === type
                    ? 'bg-[#f83900] text-white border-transparent'
                    : 'text-white border-white'
                }`}
              >
                {type.replace('_', '-')}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <input
            type="text"
            className="h-10 w-32 px-3 border-2 border-white bg-white text-black font-bold focus:outline-none focus:border-[#f83900] placeholder:text-gray-400"
            placeholder="Table No."
            value={tableId || ''}
            onChange={(e) => setTableId(e.target.value || null)}
          />
          <button className="h-10 w-10 flex items-center justify-center text-white hover:bg-gray-800 transition-none border-2 border-transparent cursor-pointer">
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              account_circle
            </span>
          </button>
          <button 
            className="h-10 w-10 flex items-center justify-center text-white hover:bg-gray-800 transition-none border-2 border-transparent cursor-pointer"
            onClick={() => navigate('/menu')}
          >
            <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>
              settings
            </span>
          </button>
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
          POS-TERMINAL-V1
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
      <div className="flex items-stretch border-l-2 border-black">
        <button 
          onClick={() => navigate('/tables')}
          className="px-6 py-2 bg-white text-black font-bold hover:bg-black hover:text-white transition-none cursor-pointer"
        >
          LOGOUT
        </button>
      </div>
    </header>
  )
}
