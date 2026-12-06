import { navigationItems } from '../data/dashboardData.js'

function Sidebar({ activeItem, onNavigate }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#dashboard" aria-label="ExpenseIQ home">
        Expense<span>IQ</span>
      </a>
      <nav className="primary-nav" aria-label="Primary navigation">
        {navigationItems.map((item) => (
          <button
            className={`nav-item${activeItem === item ? ' is-active' : ''}`}
            key={item}
            onClick={() => onNavigate(item)}
            type="button"
          >
            {item}
          </button>
        ))}
      </nav>
      <button
        className={`nav-item settings-link${activeItem === 'Settings' ? ' is-active' : ''}`}
        onClick={() => onNavigate('Settings')}
        type="button"
      >
        Settings
      </button>
    </aside>
  )
}

export default Sidebar
