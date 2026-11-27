import React, { useEffect, useState } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import OrderTimeline from '../components/OrderTimeline';
import { 
  ArrowLeft, 
  MapPin, 
  Calendar, 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  RotateCcw, 
  ShieldCheck 
} from 'lucide-react';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [searchParams] = useSearchParams();

  const isJustPlaced = searchParams.get('success') === 'true';

  const fetchOrderDetail = async () => {
    try {
      const res = await axiosInstance.get(`/api/orders/${id}`);
      setOrder(res.data);
    } catch (err) {
      console.error('Failed to load order:', err);
      setErrorMessage(err.response?.data?.message || 'Could not load order details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetail();
  }, [id]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Are you sure you want to cancel this order? Reserved medicines will be immediately returned to warehouse inventory.')) {
      return;
    }

    setCancelling(true);
    setMessage('');
    setErrorMessage('');

    try {
      const res = await axiosInstance.patch(`/api/orders/${id}/cancel`);
      setOrder(res.data);
      setMessage('Order cancelled successfully. Reserved stock has been restored to inventory.');
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to cancel order.');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '60px 0' }}>
        Loading order details...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '60px 0' }}>
        <h2>Order Not Found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
          {errorMessage || 'The specified order does not exist.'}
        </p>
        <Link to="/orders" className="btn btn-primary">Back to My Orders</Link>
      </div>
    );
  }

  const canCancel = order.status === 'PLACED' || order.status === 'CONFIRMED' || order.status === 'PROCESSING';

  return (
    <div className="container" style={{ maxWidth: '960px' }}>
      <Link to="/orders" className="btn btn-secondary btn-sm" style={{ marginBottom: '24px' }}>
        <ArrowLeft size={16} /> Back to My Orders
      </Link>

      {isJustPlaced && (
        <div className="alert alert-success" style={{ marginBottom: '24px' }}>
          <CheckCircle size={22} color="var(--success)" />
          <div>
            <strong>Order Placed Successfully!</strong> Atomic stock deduction committed. Reference ID: #{order.id}
          </div>
        </div>
      )}

      {message && (
        <div className="alert alert-success" style={{ marginBottom: '24px' }}>
          <CheckCircle size={20} />
          <span>{message}</span>
        </div>
      )}

      {errorMessage && (
        <div className="alert alert-danger" style={{ marginBottom: '24px' }}>
          <AlertCircle size={20} />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Header and Summary Card */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '20px', marginBottom: '20px' }}>
          <div>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Order Reference
            </span>
            <h1 style={{ fontSize: '1.8rem', color: 'var(--primary-dark)' }}>Order #{order.id}</h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>
              <Calendar size={14} />
              <span>Placed on: {new Date(order.createdAt).toLocaleString()}</span>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Amount</span>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-main)' }}>
              ₹{Number(order.totalAmount).toFixed(2)}
            </div>
            <span className="badge badge-in-stock" style={{ marginTop: '4px' }}>
              Payment: {order.paymentStatus}
            </span>
          </div>
        </div>

        {/* Visual Progress Stepper */}
        <div style={{ padding: '10px 0' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Fulfillment Status</span>
          <OrderTimeline status={order.status} />
        </div>

        {/* Shipping Address */}
        <div style={{ background: '#f8fafc', padding: '16px', borderRadius: 'var(--radius-md)', display: 'flex', alignItems: 'flex-start', gap: '12px', marginTop: '10px' }}>
          <MapPin size={20} color="var(--primary)" style={{ marginTop: '2px', flexShrink: 0 }} />
          <div>
            <strong style={{ fontSize: '0.9rem', display: 'block' }}>Delivery Destination:</strong>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              {order.shippingAddress}
            </p>
          </div>
        </div>
      </div>

      {/* Itemized Breakdown Table */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Ordered Medicines Breakdown</h3>
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Medicine Name</th>
                <th>Quantity</th>
                <th>Unit Snapshot Price</th>
                <th style={{ textAlign: 'right' }}>Item Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items?.map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong style={{ color: 'var(--text-main)' }}>{item.medicineName}</strong>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Medicine Ref ID: {item.medicineId}</div>
                  </td>
                  <td>{item.quantity}</td>
                  <td>₹{Number(item.unitPrice).toFixed(2)}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>
                    ₹{Number(item.subtotal).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Action Footer: Order Cancellation */}
      {canCancel && (
        <div className="card" style={{ borderColor: 'var(--danger-light)', background: '#fffaf0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h4 style={{ color: '#9a3412', marginBottom: '4px' }}>Cancel Prescription Order</h4>
            <p style={{ fontSize: '0.85rem', color: '#7c2d12', margin: 0 }}>
              Need to modify or cancel? You can cancel before dispatch. Restores stock immediately.
            </p>
          </div>

          <button
            onClick={handleCancelOrder}
            disabled={cancelling}
            className="btn btn-danger"
          >
            <RotateCcw size={16} />
            {cancelling ? 'Restoring Stock...' : 'Cancel Order & Restore Stock'}
          </button>
        </div>
      )}
    </div>
  );
}
