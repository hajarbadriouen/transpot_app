import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import './LandingPage.css';

const ROLES = [
  { id: 'client', label: 'Client', icon: '📦', desc: 'Create & track delivery orders' },
  { id: 'transporter', label: 'Transporter', icon: '🚚', desc: 'Manage fleet & assigned orders' },
  { id: 'admin', label: 'Admin', icon: '🛡️', desc: 'Full system control & analytics' },
];

export default function LandingPage() {
  const navigate = useNavigate();
  const { login, register, isLoading } = useAuthStore();
  const [selectedRole, setSelectedRole] = useState(null);
  const [mode, setMode] = useState('login'); // login | signup
  const [form, setForm] = useState({ username: '', email: '', password: '', password2: '', first_name: '', last_name: '', phone: '' });

  const handleRoleClick = (role) => {
    setSelectedRole(role);
    setMode('login');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === 'login') {
        const res = await login({ username: form.username, password: form.password });
        toast.success(`Welcome back!`);
        navigate(`/${res.role}`);
      } else {
        await register({ ...form, role: selectedRole });
        toast.success('Account created! Please log in.');
        setMode('login');
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'An error occurred.');
    }
  };

  return (
    <div className="landing">
      <div className="landing-hero">
        <div className="landing-logo">🚛 TransportHub</div>
        <h1>Logistics & delivery<br />management platform</h1>
        <p>Real-time tracking · Smart assignment · Geospatial analytics</p>
      </div>

      {!selectedRole ? (
        <div className="role-grid">
          {ROLES.map((r) => (
            <button key={r.id} className="role-card" onClick={() => handleRoleClick(r.id)}>
              <span className="role-icon">{r.icon}</span>
              <span className="role-label">{r.label}</span>
              <span className="role-desc">{r.desc}</span>
              <span className="role-cta">Login / Sign up →</span>
            </button>
          ))}
        </div>
      ) : (
        <div className="auth-modal">
          <button className="back-btn" onClick={() => setSelectedRole(null)}>← Back</button>
          <div className="auth-header">
            <span>{ROLES.find(r => r.id === selectedRole)?.icon}</span>
            <h2>{mode === 'login' ? 'Sign in' : 'Create account'} as {selectedRole}</h2>
          </div>
          <div className="mode-tabs">
            <button className={mode === 'login' ? 'active' : ''} onClick={() => setMode('login')}>Login</button>
            {selectedRole !== 'admin' && (
              <button className={mode === 'signup' ? 'active' : ''} onClick={() => setMode('signup')}>Sign up</button>
            )}
          </div>
          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div className="form-row">
                <input placeholder="First name" value={form.first_name} onChange={e => setForm({ ...form, first_name: e.target.value })} />
                <input placeholder="Last name" value={form.last_name} onChange={e => setForm({ ...form, last_name: e.target.value })} />
              </div>
            )}
            <input placeholder="Username" required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
            {mode === 'signup' && <input type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />}
            <input type="password" placeholder="Password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            {mode === 'signup' && <input type="password" placeholder="Confirm password" value={form.password2} onChange={e => setForm({ ...form, password2: e.target.value })} />}
            <button type="submit" className="submit-btn" disabled={isLoading}>
              {isLoading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
