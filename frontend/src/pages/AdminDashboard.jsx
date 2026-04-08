import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGuests, createGuest, updateGuest, deleteGuest } from '../api';
import { useAuth } from '../context/AuthContext';

const RSVP_OPTIONS = ['Pending', 'Confirmed', 'Declined'];

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editGuest, setEditGuest] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', numberOfPeople: 1, userId: '' });
  const [users, setUsers] = useState([]);

  useEffect(() => {
    fetchGuests();
    fetchUsers();
  }, []);

  const fetchGuests = async () => {
    setLoading(true);
    const data = await getGuests();
    setLoading(false);
    if (Array.isArray(data)) setGuests(data);
    else setError(data.message || 'Failed to load guests');
  };

  const fetchUsers = async () => {
    const token = localStorage.getItem('token');
    const res = await fetch('http://localhost:5001/api/admin/users', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401 || res.status === 403) {
      logout();
      navigate('/login');
      return;
    }
    const data = await res.json();
    if (Array.isArray(data)) setUsers(data);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    let result;
    if (editGuest) {
      result = await updateGuest(editGuest._id, form);
    } else {
      result = await createGuest(form);
    }
    if (result._id || result.name) {
      resetForm();
      fetchGuests();
    } else {
      setError(result.message || 'Operation failed');
    }
  };

  const handleRsvpChange = async (id, rsvpStatus) => {
    await updateGuest(id, { rsvpStatus });
    fetchGuests();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this guest?')) return;
    await deleteGuest(id);
    fetchGuests();
  };

  const handleEdit = (guest) => {
    setEditGuest(guest);
    setForm({
      name: guest.name,
      email: guest.email,
      phone: guest.phone,
      numberOfPeople: guest.numberOfPeople,
      userId: guest.userId?._id || guest.userId,
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setForm({ name: '', email: '', phone: '', numberOfPeople: 1, userId: '' });
    setEditGuest(null);
    setShowForm(false);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const rsvpBadgeClass = (status) => {
    if (status === 'Confirmed') return 'badge badge-confirmed';
    if (status === 'Declined') return 'badge badge-declined';
    return 'badge badge-pending';
  };

  const confirmed = guests.filter(g => g.rsvpStatus === 'Confirmed').length;
  const pending   = guests.filter(g => g.rsvpStatus === 'Pending').length;
  const declined  = guests.filter(g => g.rsvpStatus === 'Declined').length;

  return (
    <div className="dashboard">
      <header className="dash-header">
        <h1>💍 Admin Dashboard</h1>
        <div className="header-right">
          <span>Welcome, <strong>{user?.name}</strong></span>
          <button className="btn-secondary" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="dash-content">

        {/* ── HOW IT WORKS ── */}
        <div className="flow-guide">
          <div className="flow-guide-title">📋 How This Works — Admin Flow</div>
          <div className="flow-steps">
            <div className="flow-step">
              <div className="flow-step-num">1</div>
              <div className="flow-step-text">
                <strong>Guest Registers</strong>
                Guests sign up at /register with role "User"
              </div>
            </div>
            <div className="flow-step">
              <div className="flow-step-num">2</div>
              <div className="flow-step-text">
                <strong>You Add Their Record</strong>
                Click "+ Add Guest", fill details, select their account from dropdown
              </div>
            </div>
            <div className="flow-step">
              <div className="flow-step-num">3</div>
              <div className="flow-step-text">
                <strong>Guest Sees Invitation</strong>
                After linking, they see their invite and can RSVP from their page
              </div>
            </div>
            <div className="flow-step">
              <div className="flow-step-num">4</div>
              <div className="flow-step-text">
                <strong>You Track RSVPs</strong>
                Monitor & override RSVP status here using the dropdown in the table
              </div>
            </div>
          </div>
        </div>

        {/* ── STAT CARDS ── */}
        <div className="stats-cards">
          <div className="stat-card total">
            <div className="stat-card-num">{guests.length}</div>
            <div className="stat-card-label">Total Guests</div>
          </div>
          <div className="stat-card confirmed">
            <div className="stat-card-num">{confirmed}</div>
            <div className="stat-card-label">✅ Confirmed</div>
          </div>
          <div className="stat-card pending">
            <div className="stat-card-num">{pending}</div>
            <div className="stat-card-label">⏳ Pending</div>
          </div>
          <div className="stat-card declined">
            <div className="stat-card-num">{declined}</div>
            <div className="stat-card-label">❌ Declined</div>
          </div>
        </div>

        {/* ── SECTION HEADER ── */}
        <div className="section-header">
          <h2>Guest List</h2>
          <button className="btn-primary" onClick={() => { resetForm(); setShowForm(!showForm); }}>
            {showForm ? 'Cancel' : '+ Add Guest'}
          </button>
        </div>

        {error && <p className="error-msg">{error}</p>}

        {/* ── ADD / EDIT FORM ── */}
        {showForm && (
          <div className="form-card">
            <h3>{editGuest ? '✏️ Edit Guest' : '➕ Add New Guest'}</h3>
            <p className="form-subtitle">
              {editGuest
                ? 'Update this guest\'s details below.'
                : 'Fill in the guest\'s info and link them to their registered user account so they can see their invitation.'}
            </p>
            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Guest Name</label>
                  <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required placeholder="Full name on invitation" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required placeholder="guest@example.com" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Phone</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required placeholder="+91 XXXXX XXXXX" />
                </div>
                <div className="form-group">
                  <label>Number of People</label>
                  <input type="number" min="1" value={form.numberOfPeople} onChange={e => setForm({ ...form, numberOfPeople: parseInt(e.target.value) })} required />
                </div>
              </div>
              <div className="form-group">
                <label>🔗 Link to User Account</label>
                <select value={form.userId} onChange={e => setForm({ ...form, userId: e.target.value })} required>
                  <option value="">— Select the guest's login account —</option>
                  {users.map(u => (
                    <option key={u._id} value={u._id}>{u.name} ({u.email})</option>
                  ))}
                </select>
                <p className="field-hint">
                  {users.length === 0
                    ? '⚠️ No user accounts found. Ask your guest to register first at /register.'
                    : 'Select the account the guest uses to login. This lets them see their invitation.'}
                </p>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn-primary">{editGuest ? 'Update Guest' : 'Add Guest'}</button>
                <button type="button" className="btn-secondary" onClick={resetForm}>Cancel</button>
              </div>
            </form>
          </div>
        )}

        {/* ── GUEST TABLE ── */}
        {loading ? (
          <p className="loading-text">Loading guests…</p>
        ) : guests.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <h3>No guests added yet</h3>
            <p>Click <strong>"+ Add Guest"</strong> above to add your first guest.</p>
            <p style={{ marginTop: '0.4rem' }}>Make sure guests have registered their account first!</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <p className="table-label">💡 Tip: You can override a guest's RSVP using the dropdown in the "RSVP Status" column.</p>
            <table className="guest-table">
              <thead>
                <tr>
                  <th>Guest Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>People</th>
                  <th>Linked Account</th>
                  <th>RSVP Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {guests.map(g => (
                  <tr key={g._id}>
                    <td><strong>{g.name}</strong></td>
                    <td>{g.email}</td>
                    <td>{g.phone}</td>
                    <td style={{ textAlign: 'center' }}>{g.numberOfPeople}</td>
                    <td>
                      {g.userId?.name
                        ? <span title={g.userId.email}>👤 {g.userId.name}</span>
                        : <span style={{ color: '#bbb' }}>—</span>}
                    </td>
                    <td>
                      <select
                        className="rsvp-select"
                        value={g.rsvpStatus}
                        onChange={e => handleRsvpChange(g._id, e.target.value)}
                        title="Override RSVP (admin only)"
                      >
                        {RSVP_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                      </select>
                    </td>
                    <td>
                      <button className="btn-edit" onClick={() => handleEdit(g)}>Edit</button>
                      <button className="btn-delete" onClick={() => handleDelete(g._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}
