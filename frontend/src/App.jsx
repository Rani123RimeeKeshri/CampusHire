import { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';
import RecruiterDashboard from './pages/RecruiterDashboard';

export default function App() {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('campusHireUser'))
  );

  const handleLogout = () => {
    localStorage.removeItem('campusHireUser');
    setUser(null);
  };

  return (
    <BrowserRouter>
      {user ? (
        <div className="app-shell">
          {/* Dark SaaS Left Sidebar */}
          <aside className="sidebar">
            <div>
              <div className="sidebar-brand">
                Campus<span>Hire</span>
              </div>
              <div className="nav-item active">Dashboard Overview</div>
              <div className="nav-item">
                {user.role === 'student' ? 'Placement Drives' : 'Posted Drives'}
              </div>
              <div className="nav-item">
                {user.role === 'student' ? 'My Applications' : 'Candidate Pipeline'}
              </div>
              {user.role === 'student' && (
                <div className="nav-item">Resume Vault</div>
              )}
            </div>

            <div className="sidebar-user">
              <div style={{ fontWeight: 600, color: '#fff' }}>{user.name}</div>
              <div style={{ fontSize: '12px', color: '#94a3b8', textTransform: 'capitalize' }}>
                {user.role} Account
              </div>
              <button className="btn-danger" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </aside>

          {/* Main Content Area */}
          <div className="main-area">
            <header className="topbar">
              <h3 style={{ fontSize: '16px', color: '#334155' }}>
                {user.role === 'student' ? 'Student Placement Portal' : 'Recruiter / TPO Command Center'}
              </h3>
              <span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>
                {user.role}
              </span>
            </header>

            <Routes>
              <Route
                path="/"
                element={<Navigate to={user.role === 'student' ? '/student' : '/recruiter'} />}
              />
              <Route path="/student" element={<StudentDashboard user={user} />} />
              <Route path="/recruiter" element={<RecruiterDashboard user={user} />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </div>
        </div>
      ) : (
        <Routes>
          <Route path="/login" element={<Login setUser={setUser} />} />
          <Route path="/register" element={<Register setUser={setUser} />} />
          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      )}
    </BrowserRouter>
  );
}