import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const NAV_ITEMS = [
  {
    to: '/',
    label: 'Dashboard',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
        <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
      </svg>
    ),
  },
  {
    to: '/review',
    label: 'Code Review',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    ),
  },
]

const TECH_STACK = [
  { name: 'Jenkins', color: '#d33833' },
  { name: 'SonarQube', color: '#4e9bcd' },
  { name: 'Docker', color: '#2496ed' },
  { name: 'Ansible', color: '#ee0000' },
  { name: 'GitHub', color: '#8b949e' },
  { name: 'Ollama', color: '#3fb950' },
]

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L2 7l10 5 10-5-10-5z"/>
            <path d="M2 17l10 5 10-5"/>
            <path d="M2 12l10 5 10-5"/>
          </svg>
        </div>
        <div className="sidebar-logo-text">
          <span className="sidebar-logo-title">DevOps</span>
          <span className="sidebar-logo-sub">Review Platform</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        <p className="sidebar-section-label">Navigation</p>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `sidebar-nav-item ${isActive ? 'active' : ''}`}
          >
            <span className="sidebar-nav-icon">{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-stack">
        <p className="sidebar-section-label">Tech Stack</p>
        <div className="sidebar-tech-list">
          {TECH_STACK.map((tech) => (
            <div key={tech.name} className="sidebar-tech-item">
              <span className="sidebar-tech-dot" style={{ background: tech.color }} />
              <span>{tech.name}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-status">
          <span className="status-dot active" />
          <span>Backend Connected</span>
        </div>
      </div>
    </aside>
  )
}
