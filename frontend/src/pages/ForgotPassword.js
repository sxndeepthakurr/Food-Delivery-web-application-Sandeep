import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import { API_BASE_URL } from '../config';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [devResetUrl, setDevResetUrl] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError('');

    try {
      const res = await fetch(`${API_BASE_URL}/api/user/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Something went wrong');

      setMessage(data.message);
      if (data.resetUrlForDev) {
        setDevResetUrl(data.resetUrlForDev);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '80vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '2rem'
    }}>
      <div className="glass" style={{
        maxWidth: '400px',
        width: '100%',
        padding: '2.5rem',
        textAlign: 'center'
      }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--primary)' }}>
          Recover Password
        </h2>
        <p style={{ color: 'var(--text-light)', marginBottom: '2rem' }}>
          Enter your email and we'll send you a link to reset your password.
        </p>

        {message && <div style={{ color: 'green', marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#e2fae2', borderRadius: '8px' }}>{message}</div>}
        {error && <div style={{ color: 'red', marginBottom: '1rem', padding: '0.75rem', backgroundColor: '#fae2e2', borderRadius: '8px' }}>{error}</div>}

        {devResetUrl && (
          <div style={{
            marginTop: '1.5rem',
            marginBottom: '1.5rem',
            padding: '1.25rem',
            backgroundColor: '#fffbeb',
            border: '1px solid #fef3c7',
            borderRadius: '8px',
            textAlign: 'left'
          }}>
            <p style={{ color: '#d97706', fontWeight: 600, margin: '0 0 0.5rem 0', fontSize: '0.95rem' }}>
              🔧 Developer Testing Mode
            </p>
            <p style={{ color: '#b45309', fontSize: '0.825rem', margin: '0 0 1rem 0', lineHeight: 1.4 }}>
              SMTP email sending is not fully configured (or using ethereal). You can bypass and test the forgot password flow by opening the link below:
            </p>
            <a 
              href={devResetUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'block',
                backgroundColor: '#f59e0b',
                color: 'white',
                padding: '0.6rem',
                borderRadius: '6px',
                fontWeight: 700,
                textDecoration: 'none',
                fontSize: '0.85rem',
                textAlign: 'center',
                boxShadow: '0 2px 4px rgba(245, 158, 11, 0.2)'
              }}
            >
              Open Reset Password Page
            </a>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ position: 'relative' }}>
            <Mail size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-light)' }} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="input-field"
              required
              style={{ width: '100%', paddingLeft: '3rem' }}
            />
          </div>

          <button 
            type="submit" 
            className="btn" 
            disabled={loading}
            style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
            <ArrowRight size={20} />
          </button>
        </form>

        <p style={{ marginTop: '2rem', color: 'var(--text-light)' }}>
          Remember your password? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
