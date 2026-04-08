import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGuests, updateGuest } from '../api';
import { useAuth } from '../context/AuthContext';

const RSVP_OPTIONS = ['Pending', 'Confirmed', 'Declined'];

export default function UserPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => { fetchGuests(); }, []);

  const fetchGuests = async () => {
    setLoading(true);
    const data = await getGuests();
    setLoading(false);
    if (Array.isArray(data)) {
      setGuests(data);
    } else if (data.message === 'No token provided' || data.message === 'Invalid token') {
      logout();
      navigate('/login');
    } else {
      setError(data.message || 'Failed to load invitation');
    }
  };

  const handleRsvp = async (id, rsvpStatus) => {
    setSuccessMsg('');
    setError('');
    const result = await updateGuest(id, { rsvpStatus });
    if (result._id) {
      setSuccessMsg(`✅ RSVP updated to "${rsvpStatus}" successfully!`);
      fetchGuests();
    } else {
      setError(result.message || 'Update failed');
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  const rsvpClass = (status) => {
    if (status === 'Confirmed') return 'badge badge-confirmed';
    if (status === 'Declined') return 'badge badge-declined';
    return 'badge badge-pending';
  };

  return (
    <div className="dashboard">
      <header className="dash-header">
        <h1>💍 My Invitation</h1>
        <div className="header-right">
          <span>Welcome, <strong>{user?.name}</strong></span>
          <button className="btn-secondary" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <div className="dash-content">

        {/* ── HOW IT WORKS (guest perspective) ── */}
        <div className="info-callout">
          <strong>ℹ️ How this works:</strong> The wedding organizer (Admin) has added you to the guest list and linked your account.
          Below you'll see your invitation details. Use the <strong>RSVP buttons</strong> to confirm or decline your attendance.
          Your response is instantly visible to the Admin.
        </div>

        {/* ── HERO ── */}
        <div className="invite-hero">
          <h2>You're Invited! 🎉</h2>
          <p>Please review your invitation details below and let us know if you'll be attending.</p>
        </div>

        {error && <p className="error-msg">{error}</p>}
        {successMsg && <p className="success-msg">{successMsg}</p>}

        {loading ? (
          <p className="loading-text">Loading your invitation…</p>
        ) : guests.length === 0 ? (
          /* ── NO INVITATION YET ── */
          <div className="no-invite-box">
            <div className="icon">📭</div>
            <h3>No invitation found yet</h3>
            <p>Your account (<strong>{user?.email}</strong>) hasn't been linked to a guest record yet.</p>
            <p>This usually means the organizer hasn't added you yet. Here's what happens next:</p>
            <div className="no-invite-steps">
              <div className="step">
                <div className="step-num">1</div>
                <span>The wedding organizer logs in as <strong>Admin</strong></span>
              </div>
              <div className="step">
                <div className="step-num">2</div>
                <span>They click <strong>"+ Add Guest"</strong> and fill in your details</span>
              </div>
              <div className="step">
                <div className="step-num">3</div>
                <span>They select <strong>your account ({user?.name})</strong> from the "Link to User Account" dropdown</span>
              </div>
              <div className="step">
                <div className="step-num">4</div>
                <span>Refresh this page — your invitation will appear here! 🎉</span>
              </div>
            </div>
          </div>
        ) : (
          /* ── INVITATION CARDS ── */
          <div className="invite-list">
            {guests.map(g => (
              <div key={g._id} className="invite-card">
                <div className="invite-top">
                  <div>
                    <h3>{g.name}</h3>
                    <p>{g.email} · {g.phone}</p>
                  </div>
                  <span className={rsvpClass(g.rsvpStatus)}>{g.rsvpStatus}</span>
                </div>
                <div className="invite-details">
                  <p>👥 Party size: <strong>{g.numberOfPeople} {g.numberOfPeople === 1 ? 'person' : 'people'}</strong></p>
                </div>
                <div className="invite-rsvp">
                  <label className="invite-rsvp-label">📝 Your RSVP — Will you attend?</label>
                  <div className="rsvp-buttons">
                    {RSVP_OPTIONS.map(opt => (
                      <button
                        key={opt}
                        className={`rsvp-btn rsvp-btn-${opt.toLowerCase()} ${g.rsvpStatus === opt ? 'active' : ''}`}
                        onClick={() => handleRsvp(g._id, opt)}
                        disabled={g.rsvpStatus === opt}
                      >
                        {opt === 'Confirmed' ? '✅ ' : opt === 'Declined' ? '❌ ' : '⏳ '}{opt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
