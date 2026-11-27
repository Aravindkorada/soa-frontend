import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { Package, Eye, Calendar, Clock, AlertCircle } from 'lucide-react';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await axiosInstance.get('/api/orders/my-orders');
        setOrders(res.data);
      } catch (err) {
        console.error('Failed to fetch user orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PLACED':
      case 'CONFIRMED':
        return <span className="badge badge-otc">{status}</span>;
      case 'PROCESSING':
        return <span className="badge badge-low-stock">PROCESSING</span>;
      case 'SHIPPED':
        return <span className="badge" style={{ backgroundColor: '#e0e7ff', color: '#4338ca' }}>SHIPPED</span>;
      case 'DELIVERED':
        return <span className="badge badge-in-stock">DELIVERED</span>;
      case 'CANCELLED':
        return <span className="badge badge-out-of-stock">CANCELLED</span>;
      default:
        return <span className="badge">{status}</span>;
    }
  };

  return (
    <div className="container">
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '1.8rem', marginBottom: '6px' }}>My Prescription Orders</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Track fulfillment progress and order history
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          Loading your order history...
        </div>
      ) : orders.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
          <Package size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px auto' }} />
          <h3>No Orders Found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
            You haven't placed any pharmaceutical orders yet.
          </p>
          <Link to="/medicines" className="btn btn-primary">
            Explore Medicine Catalog
          </Link>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Order Ref</th>
                <th>Order Date</th>
                <th>Items Summary</th>
                <th>Total</th>
                <th>Fulfillment Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((ord) => {
                const totalQuantity = ord.items?.reduce((sum, it) => sum + it.quantity, 0) || 0;
                const formattedDate = ord.createdAt
                  ? new Date(ord.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'N/A';

                return (
                  <tr key={ord.id}>
                    <td>
                      <strong style={{ color: 'var(--primary-dark)' }}>#{ord.id}</strong>
                    </td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Calendar size={14} />
                        {formattedDate}
                      </div>
                    </td>
                    <td>
                      <div>
                        {ord.items?.length > 0 ? (
                          <>
                            <strong>{ord.items[0].medicineName}</strong>
                            {ord.items.length > 1 && (
                              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                                {' '}and {ord.items.length - 1} more item(s)
                              </span>
                            )}
                          </>
                        ) : (
                          'No items'
                        )}
                      </div>
                      <small style={{ color: 'var(--text-muted)' }}>{totalQuantity} total units</small>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--text-main)' }}>
                      ₹{Number(ord.totalAmount).toFixed(2)}
                    </td>
                    <td>{getStatusBadge(ord.status)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <Link to={`/orders/${ord.id}`} className="btn btn-secondary btn-sm">
                        <Eye size={14} /> Details
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
