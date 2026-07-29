import type { NavItem } from '../types'
import { ThemeToggle } from '../../settings'
import styles from './Sidebar.module.css'

interface Props {
  items: NavItem[]
  active: string
  theme: 'light' | 'dark'
  onNavigate: (id: string) => void
  onToggleTheme: () => void
}

export function Sidebar({ items, active, theme, onNavigate, onToggleTheme }: Props) {
  return (
    <nav className={styles.band}>
      {items.map(item => (
        <button
          key={item.id}
          className={`${styles.bandBtn} ${active === item.id ? styles.bandBtnActive : ''}`}
          onClick={() => onNavigate(item.id)}
          title={item.label}
        >
          {item.icon}
        </button>
      ))}
      <div className={styles.bandSpacer} />
      <ThemeToggle theme={theme} onToggle={onToggleTheme} />
    </nav>
  )
}
