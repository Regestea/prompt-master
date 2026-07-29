import { useState } from 'react'
import { Sidebar } from './features/sidebar'
import { useSettings } from './features/settings'
import { Home } from './pages/Home'
import { ProvidersPage } from './pages/Providers'
import type { NavItem } from './features/sidebar'

const navItems: NavItem[] = [
  { id: 'home', label: 'Home', icon: '⌂' },
  { id: 'providers', label: 'AI Providers', icon: '⚙' },
]

function App() {
  const [active, setActive] = useState('home')
  const { settings, toggleTheme } = useSettings()

  return (
    <>
      <Sidebar
        items={navItems}
        active={active}
        theme={settings.theme}
        onNavigate={setActive}
        onToggleTheme={toggleTheme}
      />

      <main className="main-content">
        {active === 'home' && <Home />}
        {active === 'providers' && <ProvidersPage />}
      </main>
    </>
  )
}

export default App
