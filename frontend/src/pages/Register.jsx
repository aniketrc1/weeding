import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { registerUser } from '../api';
import { useAuth } from '../context/AuthContext';

const ROLE_INFO = {
  user: {
    emoji: '🎉',
    title: 'Wedding Guest',
    desc: 'You will see your personal invitation and can confirm or decline attendance.',
  },
  admin: {
    emoji: '👑',
    title: 'Wedding Organizer (Admin)',
    desc: 'You can add guests, link them to user accounts, and manage all RSVPs.',
  },
};

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const data = await registerUser(form);
    setLoading(false);
    if (data.token) {
      login(data.user, data.token);
      navigate(data.user.role === 'admin' ? '/admin' : '/user');
    } else {
      setError(data.message || 'Registration failed');
    }
  };

  const info = ROLE_INFO[form.role];

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2>💍 Wedding Guest System</h2>
        <h3>Create Account</h3>
        {error && <p className="error-msg">{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="e.g. Rahul Sharma" />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required placeholder="you@example.com" />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required placeholder="Min. 6 characters" />
          </div>
          <div className="form-group">
            <label>I am a…</label>
            <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
              <option value="user">🎉 Wedding Guest (User)</option>
              <option value="admin">👑 Wedding Organizer (Admin)</option>
            </select>
            <div className="role-info-box">
              <strong>{info.emoji} {info.title}:</strong> {info.desc}
            </div>
          </div>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating account…' : 'Register'}
          </button>
        </form>
        <p className="auth-link">Already have an account? <Link to="/login">Login</Link></p>
      </div>
    </div>
  );
}
