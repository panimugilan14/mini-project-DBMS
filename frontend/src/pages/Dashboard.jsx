import { useState, useEffect, useCallback } from 'react';
import { getDashboard } from '../api';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getDashboard();
      setData(res.data);
    } catch {
      setError('Failed to load dashboard. Is the backend running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const maxFaculty = data?.dept_stats?.length
    ? Math.max(...data.dept_stats.map(d => d.faculty_count || 0), 1)
    : 1;

  if (loading) return (
    <div className="loading-overlay"><div className="spinner" /><span>Loading dashboard…</span></div>
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Dashboard</h1>
          <p>Welcome to Faculty Management System – overview & quick stats</p>
        </div>
      </div>

      <div className="page-body">
        {error && <div className="error-msg">{error}</div>}

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card blue">
            <div className="stat-icon blue">👥</div>
            <div>
              <div className="stat-value">{data?.total_faculty ?? 0}</div>
              <div className="stat-label">Total Faculty</div>
            </div>
          </div>
          <div className="stat-card purple">
            <div className="stat-icon purple">🏛️</div>
            <div>
              <div className="stat-value">{data?.total_departments ?? 0}</div>
              <div className="stat-label">Departments</div>
            </div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon green">📚</div>
            <div>
              <div className="stat-value">{data?.total_subjects ?? 0}</div>
              <div className="stat-label">Subjects</div>
            </div>
          </div>
          <div className="stat-card orange">
            <div className="stat-icon orange">🔗</div>
            <div>
              <div className="stat-value">{data?.total_assignments ?? 0}</div>
              <div className="stat-label">Assignments</div>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          {/* Department Faculty Distribution */}
          <div className="card">
            <h3 style={{ marginBottom: '20px', fontSize: '15px', fontWeight: 700 }}>
              Faculty by Department
            </h3>
            {data?.dept_stats?.length ? (
              <div className="dept-bar">
                {data.dept_stats.map((d, i) => (
                  <div key={i} className="dept-bar-item">
                    <div className="dept-bar-label">
                      <span style={{ fontSize: '13px' }}>{d.department_name}</span>
                      <span>{d.faculty_count}</span>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${(d.faculty_count / maxFaculty) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state"><span className="empty-state-icon">📊</span><span>No data yet</span></div>
            )}
          </div>

          {/* Recent Faculty */}
          <div className="card">
            <h3 style={{ marginBottom: '20px', fontSize: '15px', fontWeight: 700 }}>
              Recently Added Faculty
            </h3>
            {data?.recent_faculty?.length ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {data.recent_faculty.map((f, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%',
                      background: `hsl(${i * 60}, 65%, 45%)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: 14, flexShrink: 0
                    }}>
                      {f.name.charAt(0)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ fontWeight: 600, fontSize: 14, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.name}</div>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 700 }}>#{f.faculty_id}</span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{f.designation}</div>
                    </div>
                    <span className="badge badge-blue" style={{ fontSize: 11 }}>
                      {f.department_name || 'N/A'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state"><span className="empty-state-icon">👤</span><span>No faculty yet</span></div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
