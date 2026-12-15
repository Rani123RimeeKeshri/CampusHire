import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

export default function Register({ setUser }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    branch: 'CSE',
    cgpa: 8.0,
    backlogs: 0,
    skills: '',
    companyName: ''
  });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        cgpa: Number(form.cgpa),
        backlogs: Number(form.backlogs),
        skills: form.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      };
      const { data } = await API.post('/auth/register', payload);
      localStorage.setItem('campusHireUser', JSON.stringify(data));
      setUser(data);
      navigate(data.role === 'student' ? '/student' : '/recruiter');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="card auth-box">
      <h2 style={{ marginBottom: '14px' }}>Create CampusHire Account</h2>
      {error && <p className="error-text">{error}</p>}
      <form onSubmit={handleSubmit}>
        <label>Role</label>
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
          <option value="student">Student</option>
          <option value="recruiter">Recruiter / TPO</option>
        </select>

        <label>Full Name</label>
        <input
          type="text"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <label>Email</label>
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <label>Password</label>
        <input
          type="password"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        {form.role === 'student' ? (
          <>
            <div className="grid-2">
              <div>
                <label>Branch</label>
                <input
                  type="text"
                  value={form.branch}
                  onChange={(e) => setForm({ ...form, branch: e.target.value })}
                />
              </div>
              <div>
                <label>CGPA</label>
                <input
                  type="number"
                  step="0.1"
                  value={form.cgpa}
                  onChange={(e) => setForm({ ...form, cgpa: e.target.value })}
                />
              </div>
            </div>
            <label>Active Backlogs</label>
            <input
              type="number"
              value={form.backlogs}
              onChange={(e) => setForm({ ...form, backlogs: e.target.value })}
            />
            <label>Skills (comma separated)</label>
            <input
              type="text"
              placeholder="React, Node.js, MongoDB, JavaScript"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
            />
          </>
        ) : (
          <>
            <label>Company Name</label>
            <input
              type="text"
              placeholder="JTEKT India Ltd."
              required
              value={form.companyName}
              onChange={(e) => setForm({ ...form, companyName: e.target.value })}
            />
          </>
        )}

        <button type="submit" style={{ width: '100%' }}>Register</button>
      </form>
      <p style={{ marginTop: '14px', fontSize: '14px' }}>
        Already registered? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
}