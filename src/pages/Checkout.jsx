import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import axiosInstance from '../api/axiosInstance';
import { MapPin, ShieldCheck, AlertCircle, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function Checkout() {
  const { cartItems, subtotal, clearCart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  if (!isAuthenticated) {
    return (
      <div className="container" style={{ maxWidth: '500px', textAlign: 'center', padding: '60px 20px' }}>
        <div className="card">
          <h2>Sign In Required</h2>
          <p style={{ color: 'var(--text-muted)', margin: '16px 0 24px 0' }}>
            Please log in or register a customer account before placing an order.
          </p>
          <Link to="/login" className="btn btn-primary btn-block">
            Sign In to Checkout
          </Link>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ maxWidth: '500px', textAlign: 'center', padding: '60px 20px' }}>
        <div className="card">
          <h2>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-muted)', margin: '16px 0 24px 0' }}>
            There are no medicines in your cart to checkout.
          </p>
          <Link to="/medicines" className="btn btn-primary">
            Explore Medicine Catalog
          </Link>
        </div>
      </div>
    );
  }

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!shippingAddress.trim()) {
      setErrorMessage('Please provide a complete shipping address for prescription delivery.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    const orderPayload = {
      shippingAddress: shippingAddress.trim(),
      items: cartItems.map((item) => ({
        medicineId: item.id,
        quantity: item.quantity,
      })),
    };

    try {
      const res = await axiosInstance.post('/api/orders', orderPayload);
      clearCart();
      navigate(`/orders/${res.data.id}?success=true`);
    } catch (err) {
      console.error('Order placement error:', err);
      const msg =
        err.response?.data?.message ||
        'Order placement failed. An item may be out of stock or concurrency limit reached.';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '980px' }}>
      <Link to="/cart" className="btn btn-secondary btn-sm" style={{ marginBottom: '24px' }}>
        <ArrowLeft size={16} /> Back to Cart
      </Link>

      <h1 style={{ fontSize: '1.9rem', marginBottom: '8px' }}>Fulfillment & Checkout</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '32px' }}>
        Confirm shipping details to trigger atomic inventory allocation
      </p>

      {errorMessage && (
        <div className="alert alert-danger" style={{ marginBottom: '24px' }}>
          <AlertCircle size={20} />
          <div>
            <strong>Order Verification Notice:</strong> {errorMessage}
          </div>
        </div>
      )}

      <form onSubmit={handlePlaceOrder}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px', alignItems: 'start' }}>
          {/* Left Column: Shipping Address & Customer Details */}
          <div>
            <div className="card" style={{ marginBottom: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MapPin size={20} color="var(--primary)" /> Delivery Information
              </h3>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Customer Name
                </label>
                <input
                  type="text"
                  disabled
                  value={user?.name || ''}
                  style={{ width: '100%', background: '#f8fafc' }}
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Registered Email
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  style={{ width: '100%', background: '#f8fafc' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Prescription Shipping Address *
                </label>
                <textarea
                  required
                  rows="4"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="e.g. 104 Greenfield Avenue, Medical District, Hyderabad, Telangana - 500081"
                  style={{ width: '100%', resize: 'vertical' }}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Our dispatch logistics will route from the closest regional pharmaceutical hub.
                </span>
              </div>
            </div>

            <div className="card">
              <h4 style={{ marginBottom: '12px' }}>Payment Method</h4>
              <div style={{ padding: '14px', border: '1px solid var(--primary)', borderRadius: 'var(--radius-md)', background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <strong style={{ display: 'block', color: 'var(--primary-dark)' }}>Online Pharmacy Account Payment</strong>
                  <small style={{ color: 'var(--primary-dark)' }}>Instant settlement via simulated healthcare gateway</small>
                </div>
                <CheckCircle2 size={20} color="var(--primary-dark)" />
              </div>
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="card">
            <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Items Summary ({cartItems.length})</h3>

            <div style={{ maxHeight: '260px', overflowY: 'auto', marginBottom: '16px' }}>
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 0',
                    borderBottom: '1px solid var(--border-color)',
                    fontSize: '0.9rem',
                  }}
                >
                  <div>
                    <strong style={{ display: 'block' }}>{item.name}</strong>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      Qty: {item.quantity} × ₹{item.price.toFixed(2)}
                    </span>
                  </div>
                  <div style={{ fontWeight: 700 }}>
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '2px solid var(--border-color)', paddingTop: '16px', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Delivery Fee</span>
                <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>Total</span>
                <span style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary-dark)' }}>
                  ₹{subtotal.toFixed(2)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary btn-block btn-lg"
            >
              {loading ? 'Validating Stock & Placing Order...' : 'Place Prescription Order'}
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px', fontSize: '0.75rem', color: 'var(--text-muted)', justifyContent: 'center' }}>
              <ShieldCheck size={16} color="var(--primary)" />
              <span>Database rollback guaranteed if stock drops</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
