import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import AdminSidebar from '../../components/AdminSidebar';
import { ShoppingBag, Eye, CheckCircle, AlertCircle, X, Truck } from 'lucide-react';

export default function ManageOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/api/orders/admin/all');
      setOrders(res.data);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setErrorMessage('Could not load orders from Order Service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axiosInstance.patch(`/api/orders/${orderId}/status`, {
        status: newStatus,
      });
      setMessage(`Order #${orderId} status successfully updated to ${newStatus}.`);
      fetchOrders();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (err) {
      alert('Failed to update status: ' + (err.response?.data?.message || err.message));
    }
  };

  const filtered = orders.filter((ord) => {
    if (statusFilter === 'ALL') return true;
    return ord.status === statusFilter;
  });

  const statuses = ['PLACED', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', marginBottom: '4px' }}>Customer Order Management</h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Orchestrate prescription fulfillment and transit status updates
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Filter Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ padding: '8px 14px' }}
            >
              <option value="ALL">All Statuses</option>
              {statuses.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        {message && (
          <div className="alert alert-success" style={{ marginBottom: '20px' }}>
            <CheckCircle size={18} />
            <span>{message}</span>
          </div>
        )}

        {errorMessage && (
          <div className="alert alert-danger" style={{ marginBottom: '20px' }}>
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-muted)' }}>
            Loading customer orders...
          </div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ color: 'var(--text-muted)' }}>No customer orders found matching filter.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order Ref</th>
                  <th>Customer ID</th>
                  <th>Date</th>
                  <th>Items & Total</th>
                  <th>Current Status</th>
                  <th>Update Fulfillment Status</th>
                  <th style={{ textAlign: 'right' }}>Inspection</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((ord) => (
                  <tr key={ord.id}>
                    <td>
                      <strong style={{ color: 'var(--primary-dark)' }}>#{ord.id}</strong>
                    </td>
                    <td>User #{ord.userId}</td>
                    <td style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      {new Date(ord.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <strong style={{ display: 'block' }}>₹{Number(ord.totalAmount).toFixed(2)}</strong>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {ord.items?.length || 0} formulation line items
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${ord.status === 'CANCELLED' ? 'badge-out-of-stock' : ord.status === 'DELIVERED' ? 'badge-in-stock' : 'badge-otc'}`}>
                        {ord.status}
                      </span>
                    </td>
                    <td>
                      <select
                        value={ord.status}
                        disabled={ord.status === 'CANCELLED'}
                        onChange={(e) => handleStatusChange(ord.id, e.target.value)}
                        style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                      >
                        {statuses.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        onClick={() => setSelectedOrder(ord)}
                        className="btn btn-secondary btn-sm"
                        title="Inspect Order Items"
                      >
                        <Eye size={14} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal: Order Inspection */}
        {selectedOrder && (
          <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
            <div className="modal-content" style={{ maxWidth: '640px' }} onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1.3rem' }}>Order #{selectedOrder.id} Inspection</h3>
                <button onClick={() => setSelectedOrder(null)} style={{ background: 'transparent', padding: '4px' }}>
                  <X size={20} />
                </button>
              </div>

              <div style={{ background: '#f8fafc', padding: '14px', borderRadius: 'var(--radius-md)', marginBottom: '16px', fontSize: '0.9rem' }}>
                <div style={{ marginBottom: '6px' }}>
                  <strong>Customer:</strong> User ID #{selectedOrder.userId}
                </div>
                <div style={{ marginBottom: '6px' }}>
                  <strong>Destination:</strong> {selectedOrder.shippingAddress}
                </div>
                <div>
                  <strong>Placed on:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}
                </div>
              </div>

              <h4 style={{ fontSize: '1rem', marginBottom: '10px' }}>Formulation Breakdown:</h4>
              <div className="table-responsive" style={{ maxHeight: '220px', overflowY: 'auto', marginBottom: '20px' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Medicine Name</th>
                      <th>Quantity</th>
                      <th>Unit Price</th>
                      <th style={{ textAlign: 'right' }}>Subtotal</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items?.map((it) => (
                      <tr key={it.id}>
                        <td>{it.medicineName}</td>
                        <td>{it.quantity}</td>
                        <td>₹{Number(it.unitPrice).toFixed(2)}</td>
                        <td style={{ textAlign: 'right', fontWeight: 700 }}>₹{Number(it.subtotal).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Amount:</span>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--primary-dark)' }}>
                    ₹{Number(selectedOrder.totalAmount).toFixed(2)}
                  </div>
                </div>

                <button onClick={() => setSelectedOrder(null)} className="btn btn-secondary">
                  Close Inspection
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
