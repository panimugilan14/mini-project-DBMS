import { useState, useEffect, useCallback } from 'react';
import { getDepartments, createDepartment, updateDepartment, deleteDepartment } from '../api';

function DeptModal({ dept, onClose, onSave }) {
  const [form, setForm] = useState({ department_name: '', hod_name: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (dept) setForm({ department_name: dept.department_name, hod_name: dept.hod_name });
  }, [dept]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.department_name.trim() || !form.hod_name.trim()) {
      setError('All fields are required');
      return;
    }
    setSaving(true);
    try {
      if (dept) await updateDepartment(dept.department_id, form);
      else await createDepartment(form);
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
          <h2 className="modal-title">{dept ? 'Edit Department' : 'Add Department'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        {error && <div className="error-msg">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group">
              <label>DEPARTMENT NAME</label>
              <input
                type="text" placeholder="e.g. Computer Science & Engineering"
                value={form.department_name}
                onChange={e => setForm({ ...form, department_name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>HEAD OF DEPARTMENT (HOD)</label>
              <input
                type="text" placeholder="e.g. Dr. Arun Kumar"
                value={form.hod_name}
                onChange={e => setForm({ ...form, hod_name: e.target.value })}
              />
            </div>
          </div>
          <div className="form-actions" style={{ marginTop: '24px' }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : (dept ? 'Update' : 'Add Department')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Departments({ toast }) {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [editDept, setEditDept] = useState(null);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getDepartments();
      setDepartments(res.data);
    } catch { toast('Failed to load departments', 'error'); }
    finally { setLoading(false); }
  }, [toast]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete department "${name}"? This may affect faculty/subjects linked to it.`)) return;
    try {
      await deleteDepartment(id);
      toast('Department deleted', 'success');
      load();
    } catch (err) {
      toast(err.response?.data?.error || 'Delete failed', 'error');
    }
  };

  const filtered = departments.filter(d =>
    d.department_name.toLowerCase().includes(search.toLowerCase()) ||
    d.hod_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Departments</h1>
          <p>Manage academic departments and their heads</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setEditDept(null); setModal(true); }}>
          + Add Department
        </button>
      </div>

      <div className="page-body">
        <div className="table-wrapper">
          <div className="table-toolbar">
            <div className="search-input-wrap">
              <span className="search-icon">🔍</span>
              <input
                type="text" placeholder="Search departments…"
                value={search} onChange={e => setSearch(e.target.value)}
              />
            </div>
            <span className="badge badge-blue">{filtered.length} department{filtered.length !== 1 ? 's' : ''}</span>
          </div>

          {loading ? (
            <div className="loading-overlay"><div className="spinner" /><span>Loading…</span></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <span className="empty-state-icon">🏛️</span>
              <span>No departments found</span>
              <button className="btn btn-primary btn-sm" onClick={() => { setEditDept(null); setModal(true); }}>Add First Department</button>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th style={{ width: 60 }}>ID</th>
                  <th>Department Name</th>
                  <th>Head of Department</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((d, i) => (
                  <tr key={d.department_id}>
                    <td style={{ color: 'var(--text-muted)', fontWeight: 700 }}>#{d.department_id}</td>
                    <td style={{ fontWeight: 600 }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 20 }}>🏛️</span>
                        {d.department_name}
                      </span>
                    </td>
                    <td>
                      <span className="badge badge-purple">👤 {d.hod_name}</span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <button className="btn btn-secondary btn-sm" onClick={() => { setEditDept(d); setModal(true); }}>✏️ Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(d.department_id, d.department_name)}>🗑️ Delete</button>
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
        <DeptModal
          dept={editDept}
          onClose={() => setModal(false)}
          onSave={() => { setModal(false); load(); toast(editDept ? 'Department updated!' : 'Department added!', 'success'); }}
        />
      )}
    </div>
  );
}
