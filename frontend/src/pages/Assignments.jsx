import { useState, useEffect, useCallback } from 'react';
import { getAllAssignments, getDepartments, unassignSubject } from '../api';

export default function Assignments({ toast }) {
  const [assignments, setAssignments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [aRes, dRes] = await Promise.all([
        getAllAssignments(),
        getDepartments()
      ]);
      setAssignments(aRes.data);
      setDepartments(dRes.data);
    } catch {
      toast('Failed to load assignments or departments', 'error');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const handleUnassign = async (facultyId, subjectId, facultyName, subjectName) => {
    if (!window.confirm(`Unassign "${subjectName}" from ${facultyName}?`)) return;
    try {
      await unassignSubject(facultyId, subjectId);
      toast('Subject unassigned successfully', 'success');
      load();
    } catch (err) {
      toast(err.response?.data?.error || 'Failed to unassign subject', 'error');
    }
  };

  const filtered = assignments.filter(a => {
    const matchSearch = a.faculty_name.toLowerCase().includes(search.toLowerCase()) ||
      a.subject_name.toLowerCase().includes(search.toLowerCase()) ||
      (a.department_name && a.department_name.toLowerCase().includes(search.toLowerCase()));
      
    const matchDept = filterDept ? a.department_name === filterDept : true;
    
    return matchSearch && matchDept;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Assignments Registry</h1>
          <p>Global view of all faculty-to-subject assignments</p>
        </div>
      </div>

      <div className="page-body">
        <div className="table-wrapper">
          <div className="table-toolbar">
            <div className="search-input-wrap">
              <span className="search-icon">🔍</span>
              <input
                type="text" placeholder="Search by faculty, subject, or dept…"
                value={search} onChange={e => setSearch(e.target.value)}
              />
            </div>
            
            <select
              style={{ padding: '8px 12px', fontSize: '13px', minWidth: 180 }}
              value={filterDept} onChange={e => setFilterDept(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map(d => (
                <option key={d.department_id} value={d.department_name}>
                  {d.department_name}
                </option>
              ))}
            </select>
            
            <span className="badge badge-purple">{filtered.length} assignment{filtered.length !== 1 ? 's' : ''}</span>
          </div>

          {loading ? (
            <div className="loading-overlay"><div className="spinner" /><span>Loading…</span></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">🔗</span>
              <span>No assignments found</span>
              <p style={{ fontSize: 13, marginTop: 4 }}>Go to the Faculty page to assign subjects.</p>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th style={{ width: 60 }}>ID</th>
                  <th>Faculty Member</th>
                  <th>Department</th>
                  <th>Assigned Subject</th>
                  <th>Credits</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a, i) => (
                  <tr key={`${a.faculty_id}-${a.subject_id}`}>
                    <td style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)' }}>
                      #{a.faculty_id}
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 16 }}>👤</span>
                        {a.faculty_name}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      {a.department_name || '—'}
                    </td>
                    <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>
                      📖 {a.subject_name}
                    </td>
                    <td>
                      <span className="badge badge-blue">{a.credits} cr</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <button 
                          className="btn btn-danger btn-sm" 
                          onClick={() => handleUnassign(a.faculty_id, a.subject_id, a.faculty_name, a.subject_name)}
                        >
                          Unassign ✕
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
