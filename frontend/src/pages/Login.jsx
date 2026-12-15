import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../services/api';

export default function Login({ setUser }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await API.post('/auth/login', { email, password });
      localStorage.setItem('campusHireUser', JSON.stringify(data));
      setUser(data);
      navigate(data.role === 'student' ? '/student' : '/recruiter');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="card auth-box">
      <h2 style={{ marginBottom: '14px' }}>Login to CampusHire</h2>
      {error && <p className="error-text">{error}</p>}
      <form onSubmit={handleLogin}>
        <label>Email</label>
        <input
          type="email"
          placeholder="rani@bbit.edu.in"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <label>Password</label>
        <input
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" style={{ width: '100%' }}>Login</button>
      </form>
      <p style={{ marginTop: '14px', fontSize: '14px' }}>
        New user? <Link to="/register">Create an account</Link>
      </p>
    </div>
  );
}