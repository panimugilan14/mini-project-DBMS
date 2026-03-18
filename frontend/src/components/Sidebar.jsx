export default function Sidebar({ page, setPage }) {
  const nav = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'faculty', label: 'Faculty', icon: '👥' },
    { id: 'departments', label: 'Departments', icon: '🏛️' },
    { id: 'subjects', label: 'Subjects', icon: '📚' },
    { id: 'assignments', label: 'Assignments', icon: '🔗' },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-icon">🎓</div>
        <div className="brand-title">FacultyMS</div>
        <div className="brand-sub">Management System</div>
      </div>

      <nav className="sidebar-nav">
        {nav.map(item => (
          <button
            key={item.id}
            className={`nav-link ${page === item.id ? 'active' : ''}`}
            onClick={() => setPage(item.id)}
          >
            <span className="nav-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        Faculty Management System v1.0
      </div>
    </aside>
  );
}
