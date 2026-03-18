import { useState, useEffect, useCallback } from 'react';
import { getSubjects, getDepartments, createSubject, updateSubject, deleteSubject } from '../api';

function SubjectModal({ subject, departments, onClose, onSave }) {
  const [form, setForm] = useState({ subject_name: '', credits: 3, department_id: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (subject) setForm({
      subject_name: subject.subject_name,
      credits: subject.credits,
      department_id: subject.department_id || '',
    });
  }, [subject]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject_name.trim() || !form.credits) {
      setError('Subject name and credits are required');
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, credits: Number(form.credits), department_id: form.department_id || null };
      if (subject) await updateSubject(subject.subject_id, payload);
      else await createSubject(payload);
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
          <h2 className="modal-title">{subject ? 'Edit Subject' : 'Add Subject'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group full">
              <label>SUBJECT NAME</label>
              <input
                type="text" placeholder="e.g. Data Structures"
                value={form.subject_name}
                onChange={e => setForm({ ...form, subject_name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>CREDITS</label>
              <input
                type="number" min="1" max="10" placeholder="e.g. 4"
                value={form.credits}
                onChange={e => setForm({ ...form, credits: e.target.value })}
              />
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
              {saving ? 'Saving…' : (subject ? 'Update' : 'Add Subject')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Subjects({ toast }) {
  const [subjects, setSubjects] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editSubject, setEditSubject] = useState(null);
  const [search, setSearch] = useState('');
  const [filterDept, setFilterDept] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [sRes, dRes] = await Promise.all([getSubjects(), getDepartments()]);
      setSubjects(sRes.data);
      setDepartments(dRes.data);
    } catch { toast('Failed to load subjects', 'error'); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete subject "${name}"?`)) return;
    try {
      await deleteSubject(id);
      toast('Subject deleted', 'success');
      load();
    } catch (err) {
      toast(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  const filtered = subjects.filter(s => {
    const matchSearch = s.subject_name.toLowerCase().includes(search.toLowerCase());
    const matchDept = filterDept ? s.department_id == filterDept : true;
    return matchSearch && matchDept;
  });

  const creditColor = (c) => c >= 4 ? 'badge-orange' : c >= 3 ? 'badge-blue' : 'badge-green';

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Subjects</h1>
          <p>Manage academic subjects and their credit allocations</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditSubject(null); setModal(true); }}>
          + Add Subject
        </button>
      </div>

      <div className="page-body">
        <div className="table-wrapper">
          <div className="table-toolbar">
            <div className="search-input-wrap">
              <span className="search-icon">🔍</span>
              <input
                type="text" placeholder="Search subjects…"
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
            <span className="badge badge-green">{filtered.length} subject{filtered.length !== 1 ? 's' : ''}</span>
          </div>

          {loading ? (
            <div className="loading-overlay"><div className="spinner" /><span>Loading…</span></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">📚</span>
              <span>No subjects found</span>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditSubject(null); setModal(true); }}>Add First Subject</button>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th style={{ width: 60 }}>ID</th>
                  <th>Subject Name</th>
                  <th>Credits</th>
                  <th>Department</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.subject_id}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: 700 }}>#{s.subject_id}</td>
                    <td style={{ fontWeight: 600 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 18 }}>📖</span>
                        {s.subject_name}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${creditColor(s.credits)}`}>{s.credits} credits</span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                      {s.department_name || <span style={{ color: 'var(--text-muted)' }}>—</span>}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setEditSubject(s); setModal(true); }}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(s.subject_id, s.subject_name)}>🗑️ Delete</button>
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
        <SubjectModal
          subject={editSubject}
          departments={departments}
          onClose={() => setModal(false)}
          onSave={() => { setModal(false); load(); toast(editSubject ? 'Subject updated!' : 'Subject added!', 'success'); }}
        />
      )}
    </div>
  );
}
