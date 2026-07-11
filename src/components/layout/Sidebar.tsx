import { NavLink } from 'react-router-dom'
import { cn } from '@/utils/cn'

interface NavItem {
  label: string
  path: string
  icon: string
}

const NAV_ITEMS: NavItem[] = [
  { label: 'ORDERS', path: '/pos',     icon: '🧾' },
  { label: 'TABLES', path: '/tables',  icon: '🪑' },
  { label: 'MENU',   path: '/menu',    icon: '📋' },
  { label: 'REPORTS',path: '/reports', icon: '📊' },
]

/**
 * Sidebar navigation — persistent across all screens.
 * Active route is highlighted with inverted black/white style.
 */
export function Sidebar() {
  return (
    <nav
      className="flex w-[72px] flex-col border-r-[2px] border-[#0d0d0d] bg-white"
      aria-label="Main navigation"
    >
      {/* Logo / Brand mark */}
      <div className="flex h-14 items-center justify-center border-b-[2px] border-[#0d0d0d]">
        <span className="text-[11px] font-bold leading-tight text-center text-[#0d0d0d]">
          RAPID<br />POS
        </span>
      </div>

      {/* Nav links */}
      <ul className="flex flex-1 flex-col" role="list">
        {NAV_ITEMS.map((item) => (
          <li key={item.path}>
            <NavLink
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-1 py-4 w-full',
                  'text-[10px] font-bold uppercase tracking-wide',
                  'border-b-[2px] border-[#0d0d0d]',
                  'transition-colors duration-[var(--transition-fast)]',
                  isActive
                    ? 'bg-[#0d0d0d] text-white'
                    : 'bg-white text-[#0d0d0d] hover:bg-[#0d0d0d] hover:text-white',
                )
              }
            >
              <span className="text-lg" aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          </li>
        ))}
      </ul>

      {/* Bottom spacer */}
      <div className="h-14 border-t-[2px] border-[#0d0d0d]" />
    </nav>
  )
}
