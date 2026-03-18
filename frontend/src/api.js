import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
});

// ── Departments ──────────────────────────────────────────
export const getDepartments = () => API.get('/departments');
export const getDepartment = (id) => API.get(`/departments/${id}`);
export const createDepartment = (data) => API.post('/departments', data);
export const updateDepartment = (id, data) => API.put(`/departments/${id}`, data);
export const deleteDepartment = (id) => API.delete(`/departments/${id}`);

// ── Faculty ──────────────────────────────────────────────
export const getFaculty = (params) => API.get('/faculty', { params });
export const getFacultyById = (id) => API.get(`/faculty/${id}`);
export const createFaculty = (data) => API.post('/faculty', data);
export const updateFaculty = (id, data) => API.put(`/faculty/${id}`, data);
export const deleteFaculty = (id) => API.delete(`/faculty/${id}`);

// ── Subjects ─────────────────────────────────────────────
export const getSubjects = () => API.get('/subjects');
export const getSubject = (id) => API.get(`/subjects/${id}`);
export const createSubject = (data) => API.post('/subjects', data);
export const updateSubject = (id, data) => API.put(`/subjects/${id}`, data);
export const deleteSubject = (id) => API.delete(`/subjects/${id}`);

// ── Faculty-Subject Assignments ───────────────────────────
export const getAssignedSubjects = (facultyId) => API.get(`/assign-subjects/${facultyId}`);
export const getAllAssignments = () => API.get('/assign-subjects/all');
export const assignSubjects = (data) => API.post('/assign-subjects', data);
export const unassignSubject = (facultyId, subjectId) =>
  API.delete(`/assign-subjects/${facultyId}/${subjectId}`);

// ── Dashboard ─────────────────────────────────────────────
export const getDashboard = () => API.get('/dashboard');

export default API;
