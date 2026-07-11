import { Outlet } from 'react-router-dom'
import { TopBar } from './TopBar'

/**
 * AppShell — the persistent layout wrapping all screens.
 * Contains the TopBar navigation and handles page scrolling.
 */
export function AppShell() {
  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#f9f9f9]">
      <TopBar />
      <main className="flex-1 overflow-hidden relative">
        <Outlet />
      </main>
    </div>
  )
}
