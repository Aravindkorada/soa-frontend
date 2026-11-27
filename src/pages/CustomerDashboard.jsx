import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axiosInstance';
import { Package, ShoppingBag, ArrowRight, Clock, ShieldCheck } from 'lucide-react';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axiosInstance.get('/api/orders/my-orders');
        setRecentOrders(res.data.slice(0, 3));
      } catch (err) {
        console.error('Failed to load recent orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="container">
      {/* Welcome Card */}
      <div className="card" style={{ background: 'linear-gradient(135deg, #f0fdfa, #e0f2fe)', borderColor: '#99f6e4', marginBottom: '32px', padding: '32px' }}>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--primary-dark)', marginBottom: '8px' }}>
          Welcome back, {user?.name}!
        </h1>
        <p style={{ color: 'var(--text-muted)', maxWidth: '600px', marginBottom: '20px' }}>
          Manage your pharmaceutical orders, verify delivery schedules, and restock essential prescription medicines.
        </p>

        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
          <Link to="/medicines" className="btn btn-primary">
            <ShoppingBag size={16} /> Browse Medicine Catalog
          </Link>
          <Link to="/orders" className="btn btn-secondary">
            <Package size={16} /> View All Orders
          </Link>
        </div>
      </div>

      {/* Recent Orders Section */}
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3>Recent Orders</h3>
        <Link to="/orders" style={{ fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
          View History <ArrowRight size={14} />
        </Link>
      </div>

      {loading ? (
        <div style={{ padding: '40px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
          Loading your recent orders...
        </div>
      ) : recentOrders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <Package size={40} color="var(--text-muted)" style={{ margin: '0 auto 12px auto' }} />
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>You haven't placed any orders yet.</p>
          <Link to="/medicines" className="btn btn-primary btn-sm">Start Shopping</Link>
        </div>
      ) : (
        <div className="grid grid-cols-3">
          {recentOrders.map((ord) => (
            <div key={ord.id} className="card card-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <strong style={{ color: 'var(--primary-dark)' }}>Order #{ord.id}</strong>
                <span className="badge badge-otc">{ord.status}</span>
              </div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                Placed: {new Date(ord.createdAt).toLocaleDateString()}
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '16px' }}>
                ₹{Number(ord.totalAmount).toFixed(2)}
              </div>
              <Link to={`/orders/${ord.id}`} className="btn btn-secondary btn-sm btn-block">
                Track Order
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
