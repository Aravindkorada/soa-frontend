import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Phone, Shield, Package, LogOut } from 'lucide-react';

export default function Profile() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <div className="container" style={{ maxWidth: '640px', marginTop: '30px' }}>
      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '28px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            color: '#fff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.5rem',
            fontWeight: 800
          }}>
            {user?.name ? user.name[0].toUpperCase() : 'U'}
          </div>

          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{user?.name}</h2>
            <span className={`badge ${isAdmin ? 'badge-rx' : 'badge-otc'}`}>
              {user?.role} ACCOUNT
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Mail size={18} color="var(--text-muted)" />
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Email Address</span>
              <strong>{user?.email}</strong>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Shield size={18} color="var(--text-muted)" />
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>User ID</span>
              <span>#{user?.id}</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          {!isAdmin && (
            <Link to="/orders" className="btn btn-primary">
              <Package size={16} /> View My Orders
            </Link>
          )}

          {isAdmin && (
            <Link to="/admin" className="btn btn-primary">
              <Shield size={16} /> Open Admin Console
            </Link>
          )}

          <button onClick={logout} className="btn btn-secondary">
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>
    </div>
  );
}
