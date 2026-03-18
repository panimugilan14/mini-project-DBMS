import { useState, useEffect, useCallback } from 'react';
import {
  getFaculty, getDepartments, getSubjects,
  createFaculty, updateFaculty, deleteFaculty,
  getAssignedSubjects, assignSubjects
} from '../api';

const DESIGNATIONS = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Lab Instructor', 'Visiting Faculty'];

function AssignSubjectsModal({ faculty, allSubjects, onClose, onSave, toast }) {
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getAssignedSubjects(faculty.faculty_id)
      .then(res => setSelected(res.data.map(s => s.subject_id)))
      .catch(() => {});
  }, [faculty.faculty_id]);

  const toggleSubject = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await assignSubjects({ faculty_id: faculty.faculty_id, subject_ids: selected });
      toast(`Assigned ${selected.length} subject(s) to ${faculty.name}`, 'success');
      onSave();
    } catch (err) {
      toast(err.response?.data?.error || 'Assignment failed', 'error');
    } finally {
      setSaving(false);
    }
  };

  const filtered = allSubjects.filter(s =>
    s.subject_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: 620 }}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Assign Subjects</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 3 }}>
              For: <strong style={{ color: 'var(--text-primary)' }}>{faculty.name}</strong>
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div style={{ marginBottom: 12 }}>
          <div className="search-input-wrap" style={{ maxWidth: '100%' }}>
            <span className="search-icon">🔍</span>
            <input
              type="text" placeholder="Search subjects…"
              value={search} onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
          {selected.length} subject(s) selected — click to toggle
        </p>

        <div className="subject-picker">
          {filtered.map(s => (
            <div
              key={s.subject_id}
              className={`subject-pick-item ${selected.includes(s.subject_id) ? 'selected' : ''}`}
              onClick={() => toggleSubject(s.subject_id)}
            >
              <input
                type="checkbox"
                readOnly checked={selected.includes(s.subject_id)}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{s.subject_name}</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{s.credits} credits</div>
              </div>
            </div>
          ))}
        </div>

        <div className="form-actions" style={{ marginTop: 20 }}>
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : `Save (${selected.length} subjects)`}
          </button>
        </div>
      </div>
    </div>
  );
}

function FacultyModal({ faculty, departments, onClose, onSave }) {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', designation: '', experience_years: '', department_id: ''
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (faculty) setForm({
      name: faculty.name,
      email: faculty.email,
      phone: faculty.phone || '',
      designation: faculty.designation || '',
      experience_years: faculty.experience_years || '',
      department_id: faculty.department_id || '',
    });
  }, [faculty]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setError('Name and Email are required');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, experience_years: Number(form.experience_years) || 0, department_id: form.department_id || null };
      if (faculty) await updateFaculty(faculty.faculty_id, payload);
      else await createFaculty(payload);
      onSave();
    } catch (err) {
      setError(err.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{faculty ? 'Edit Faculty' : 'Add Faculty'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>FULL NAME</label>
              <input
                type="text" placeholder="e.g. Dr. Arun Kumar"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>EMAIL</label>
              <input
                type="email" placeholder="email@college.edu"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>PHONE</label>
              <input
                type="tel" placeholder="e.g. 9876543210"
                value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>EXPERIENCE (YEARS)</label>
              <input
                type="number" min="0" max="50" placeholder="e.g. 5"
                value={form.experience_years}
                onChange={e => setForm({ ...form, experience_years: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>DESIGNATION</label>
              <select value={form.designation} onChange={e => setForm({ ...form, designation: e.target.value })}>
                <option value="">-- Select --</option>
                {DESIGNATIONS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>DEPARTMENT</label>
              <select value={form.department_id} onChange={e => setForm({ ...form, department_id: e.target.value })}>
                <option value="">-- Select Department --</option>
                {departments.map(d => (
                  <option key={d.department_id} value={d.department_id}>{d.department_name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="form-actions" style={{ marginTop: '24px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : (faculty ? 'Update Faculty' : 'Add Faculty')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Faculty({ toast }) {
  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [assignModal, setAssignModal] = useState(false);
  const [editFaculty, setEditFaculty] = useState(null);
  const [assignFaculty, setAssignFaculty] = useState(null);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterDept) params.department = filterDept;
      const [fRes, dRes, sRes] = await Promise.all([
        getFaculty(params), getDepartments(), getSubjects()
      ]);
      setFaculty(fRes.data);
      setDepartments(dRes.data);
      setSubjects(sRes.data);
    } catch { toast('Failed to load faculty', 'error'); }
    finally { setLoading(false); }
  }, [search, filterDept, toast]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete faculty "${name}"? Their subject assignments will also be removed.`)) return;
    try {
      await deleteFaculty(id);
      toast('Faculty deleted', 'success');
      load();
    } catch (err) {
      toast(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  const avatarColor = (name) => {
    const colors = ['#facc15', '#eab308', '#fbbf24', '#f59e0b', '#f97316', '#d97706'];
    return colors[name.charCodeAt(0) % colors.length];
  };

  const badgeForDesignation = (d) => {
    if (!d) return 'badge-blue';
    if (d.includes('Professor') && !d.includes('Associate') && !d.includes('Assistant')) return 'badge-orange';
    if (d.includes('Associate')) return 'badge-purple';
    if (d.includes('Assistant')) return 'badge-blue';
    return 'badge-green';
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Faculty</h1>
          <p>Manage faculty members, their details and subject assignments</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditFaculty(null); setModal(true); }}>
          + Add Faculty
        </button>
      </div>

      <div className="page-body">
        <div className="table-wrapper">
          <div className="table-toolbar">
            <div className="search-input-wrap">
              <span className="search-icon">🔍</span>
              <input
                type="text" placeholder="Search by name, email, designation…"
                value={search} onChange={e => setSearch(e.target.value)}
              />
            </div>
            <select
              style={{ padding: '8px 12px', fontSize: '13px', minWidth: 180 }}
              value={filterDept} onChange={e => setFilterDept(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map(d => <option key={d.department_id} value={d.department_id}>{d.department_name}</option>)}
            </select>
            <span className="badge badge-blue">{faculty.length} faculty</span>
          </div>

          {loading ? (
            <div className="loading-overlay"><div className="spinner" /><span>Loading…</span></div>
          ) : faculty.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">👥</span>
              <span>No faculty found</span>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditFaculty(null); setModal(true); }}>Add First Faculty Member</button>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th style={{ width: 60 }}>ID</th>
                  <th>Faculty</th>
                  <th>Contact</th>
                  <th>Designation</th>
                  <th>Department</th>
                  <th>Exp.</th>
                  <th>Subjects</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {faculty.map(f => (
                  <tr key={f.faculty_id}>
                    <td style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-muted)' }}>
                      #{f.faculty_id}
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 36, height: 36, borderRadius: '50%',
                          background: avatarColor(f.name),
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontWeight: 700, fontSize: 14, flexShrink: 0, color: '#fff'
                        }}>
                          {f.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: 14 }}>{f.name}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div style={{ fontSize: 13 }}>
                        <div style={{ marginBottom: 2 }}>✉️ {f.email}</div>
                        {f.phone && <div style={{ color: 'var(--text-muted)' }}>📞 {f.phone}</div>}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${badgeForDesignation(f.designation)}`}>
                        {f.designation || '—'}
                      </span>
                    </td>
                    <td style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                      {f.department_name || <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    <td style={{ fontSize: 13 }}>
                      <span className="badge badge-green">{f.experience_years} yr{f.experience_years !== 1 ? 's' : ''}</span>
                    </td>
                    <td>
                      <span
                        className="badge badge-blue"
                        style={{ cursor: 'pointer' }}
                        onClick={() => { setAssignFaculty(f); setAssignModal(true); }}
                        title="Click to manage subjects"
                      >
                        📚 {f.subject_count}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => { setAssignFaculty(f); setAssignModal(true); }}
                          title="Assign Subjects"
                        >
                          🔗 Assign
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setEditFaculty(f); setModal(true); }}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(f.faculty_id, f.name)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modal && (
        <FacultyModal
          faculty={editFaculty}
          departments={departments}
          onClose={() => setModal(false)}
          onSave={() => { setModal(false); load(); toast(editFaculty ? 'Faculty updated!' : 'Faculty added!', 'success'); }}
        />
      )}

      {assignModal && assignFaculty && (
        <AssignSubjectsModal
          faculty={assignFaculty}
          allSubjects={subjects}
          onClose={() => setAssignModal(false)}
          onSave={() => { setAssignModal(false); load(); }}
          toast={toast}
        />
      )}
    </div>
  );
}
