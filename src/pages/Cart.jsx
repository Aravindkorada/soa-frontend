import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';

export default function Cart() {
  const { cartItems, updateQuantity, removeFromCart, clearCart, subtotal } = useCart();

  if (cartItems.length === 0) {
    return (
      <div className="container" style={{ maxWidth: '650px', textAlign: 'center', padding: '60px 20px' }}>
        <div className="card" style={{ padding: '40px' }}>
          <ShoppingBag size={54} color="var(--text-muted)" style={{ margin: '0 auto 16px auto' }} />
          <h2>Your Cart is Empty</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            Explore our pharmaceutical medicine catalog and add required medicines to your cart.
          </p>
          <Link to="/medicines" className="btn btn-primary">
            Explore Medicine Catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '1000px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 style={{ fontSize: '1.8rem' }}>Prescription Shopping Cart</h1>
          <p style={{ color: 'var(--text-muted)' }}>Review your items before proceeding to secure order placement</p>
        </div>
        <button onClick={clearCart} className="btn btn-secondary btn-sm" style={{ color: 'var(--danger)' }}>
          <Trash2 size={14} /> Clear Cart
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '30px', alignItems: 'start' }}>
        {/* Cart Items Table */}
        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>Medicine</th>
                <th>Price</th>
                <th style={{ textAlign: 'center' }}>Quantity</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {cartItems.map((item) => {
                const itemTotal = item.price * item.quantity;
                const isMax = item.quantity >= item.stockQuantity;

                return (
                  <tr key={item.id}>
                    <td>
                      <Link to={`/medicines/${item.id}`} style={{ fontWeight: 600, color: 'var(--text-main)' }}>
                        {item.name}
                      </Link>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{item.manufacturer}</div>
                      {isMax && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--warning)', display: 'block', marginTop: '2px' }}>
                          Max available stock reached ({item.stockQuantity})
                        </span>
                      )}
                    </td>
                    <td>₹{item.price.toFixed(2)}</td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          style={{ padding: '6px 10px', background: 'transparent' }}
                          title="Decrease"
                        >
                          <Minus size={13} />
                        </button>
                        <span style={{ padding: '0 10px', fontWeight: 700, fontSize: '0.9rem' }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isMax}
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          style={{ padding: '6px 10px', background: 'transparent', opacity: isMax ? 0.3 : 1 }}
                          title={isMax ? 'Cannot exceed available stock' : 'Increase'}
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </td>
                    <td style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>
                      ₹{itemTotal.toFixed(2)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="btn btn-secondary btn-sm"
                        style={{ color: 'var(--danger)', padding: '6px' }}
                        title="Remove item"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Summary Card */}
        <div className="card" style={{ padding: '24px' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '1.2rem' }}>Order Summary</h3>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Items Subtotal</span>
            <span>₹{subtotal.toFixed(2)}</span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '0.95rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Standard Shipping</span>
            <span style={{ color: 'var(--success)', fontWeight: 600 }}>FREE</span>
          </div>

          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px', marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, fontSize: '1.1rem' }}>Total Amount</span>
            <span style={{ fontWeight: 800, fontSize: '1.5rem', color: 'var(--primary-dark)' }}>
              ₹{subtotal.toFixed(2)}
            </span>
          </div>

          <Link to="/checkout" className="btn btn-primary btn-block btn-lg">
            Proceed to Checkout <ArrowRight size={18} />
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '16px', fontSize: '0.75rem', color: 'var(--text-muted)', justifyContent: 'center' }}>
            <ShieldCheck size={16} color="var(--primary)" />
            <span>Stock reserved with atomic verification</span>
          </div>
        </div>
      </div>
    </div>
  );
}
