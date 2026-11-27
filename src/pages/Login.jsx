import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, ShieldAlert, CheckCircle2, User, KeyRound } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const isExpired = searchParams.get('expired') === 'true';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email || !password) {
      setErrorMessage('Please fill in both email and password.');
      return;
    }

    const res = await login(email, password);
    if (res.success) {
      if (res.user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/medicines');
      }
    } else {
      setErrorMessage(res.message);
    }
  };

  const handleQuickLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setErrorMessage('');
    const res = await login(demoEmail, demoPassword);
    if (res.success) {
      if (res.user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate('/medicines');
      }
    } else {
      setErrorMessage(res.message);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '460px', marginTop: '40px' }}>
      <div className="card">
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            display: 'inline-flex',
            padding: '12px',
            borderRadius: '50%',
            background: 'var(--primary-light)',
            color: 'var(--primary)',
            marginBottom: '12px'
          }}>
            <Lock size={28} />
          </div>
          <h2>Sign In to Platform</h2>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Enter credentials or select a 1-click demo persona
          </p>
        </div>

        {isExpired && (
          <div className="alert alert-warning">
            Your session has expired. Please sign in again.
          </div>
        )}

        {errorMessage && (
          <div className="alert alert-danger">
            <ShieldAlert size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@apothecary.com"
                style={{ width: '100%', paddingLeft: '38px' }}
              />
              <Mail size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
            </div>
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                style={{ width: '100%', paddingLeft: '38px' }}
              />
              <KeyRound size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary btn-block">
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Credentials Quick Fill Section */}
        <div style={{ marginTop: '28px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', display: 'block', marginBottom: '10px' }}>
            One-Click Demo Credentials
          </span>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button
              type="button"
              onClick={() => handleQuickLogin('admin@apothecary.com', 'Admin@123')}
              disabled={loading}
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'flex-start', background: '#f8fafc', borderColor: '#cbd5e1' }}
            >
              <User size={15} color="var(--accent)" />
              <div style={{ textAlign: 'left' }}>
                <strong style={{ display: 'block', color: 'var(--text-main)' }}>Demo Administrator</strong>
                <small style={{ color: 'var(--text-muted)' }}>admin@apothecary.com (Full Control)</small>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleQuickLogin('customer@apothecary.com', 'Customer@123')}
              disabled={loading}
              className="btn btn-secondary btn-sm"
              style={{ justifyContent: 'flex-start', background: '#f8fafc', borderColor: '#cbd5e1' }}
            >
              <User size={15} color="var(--primary)" />
              <div style={{ textAlign: 'left' }}>
                <strong style={{ display: 'block', color: 'var(--text-main)' }}>Demo Customer</strong>
                <small style={{ color: 'var(--text-muted)' }}>customer@apothecary.com (Place Orders)</small>
              </div>
            </button>
          </div>
        </div>

        <div style={{ marginTop: '20px', textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
          Don't have an account? <Link to="/register">Create customer account</Link>
        </div>
      </div>
    </div>
  );
}
