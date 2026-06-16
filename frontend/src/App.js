import React from 'react';
import { ToastProvider } from './hooks/useToast';
import EmployeeDirectory from './pages/EmployeeDirectory';
import './styles/global.css';

function App() {
  return (
    <ToastProvider>
      <div className="app">
        <nav className="navbar">
          <div className="navbar-brand">
            <div className="brand-icon">ED</div>
            <span>EmpDirectory</span>
          </div>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Employee Management System
          </span>
        </nav>
        <main className="main-content">
          <EmployeeDirectory />
        </main>
      </div>
    </ToastProvider>
  );
}

export default App;
