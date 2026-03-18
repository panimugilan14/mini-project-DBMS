import { useState, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Toast from './components/Toast';
import Dashboard from './pages/Dashboard';
import Faculty from './pages/Faculty';
import Departments from './pages/Departments';
import Subjects from './pages/Subjects';
import Assignments from './pages/Assignments';
import './index.css';

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [toasts, setToasts] = useState([]);

  const toast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const renderPage = () => {
    switch (page) {
      case 'dashboard':    return <Dashboard />;
      case 'faculty':      return <Faculty toast={toast} />;
      case 'departments':  return <Departments toast={toast} />;
      case 'subjects':     return <Subjects toast={toast} />;
      case 'assignments':  return <Assignments toast={toast} />;
      default:             return <Dashboard />;
    }
  };

  return (
    <div className="app-layout">
      <Sidebar page={page} setPage={setPage} />
      <main className="main-content">
        {renderPage()}
      </main>
      <Toast toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
