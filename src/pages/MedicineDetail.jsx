import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import { useCart } from '../context/CartContext';
import { 
  ArrowLeft, 
  ShoppingCart, 
  Check, 
  ShieldCheck, 
  AlertTriangle, 
  Calendar, 
  Layers, 
  Building2, 
  FileText 
} from 'lucide-react';

export default function MedicineDetail() {
  const { id } = useParams();
  const [medicine, setMedicine] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const { addToCart, cartItems } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await axiosInstance.get(`/api/medicines/${id}`);
        setMedicine(res.data);
      } catch (err) {
        console.error('Failed to load medicine details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '60px 0' }}>
        Loading medicine details...
      </div>
    );
  }

  if (!medicine) {
    return (
      <div className="container" style={{ textAlign: 'center', padding: '60px 0' }}>
        <h2>Medicine not found</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>The requested pharmaceutical item could not be retrieved.</p>
        <Link to="/medicines" className="btn btn-primary">Back to Catalog</Link>
      </div>
    );
  }

  const inCart = cartItems.find((item) => item.id === medicine.id);
  const currentInCartQty = inCart ? inCart.quantity : 0;
  const maxCanAdd = Math.max(0, medicine.stockQuantity - currentInCartQty);
  const isOutOfStock = medicine.stockQuantity <= 0;

  const handleAddToCart = () => {
    if (quantity <= 0 || quantity > maxCanAdd) return;
    const ok = addToCart(medicine, quantity);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '960px' }}>
      <Link to="/medicines" className="btn btn-secondary btn-sm" style={{ marginBottom: '24px' }}>
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      <div className="card" style={{ padding: '36px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '40px' }}>
          {/* Drug Specifications */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
              <span className="badge badge-otc" style={{ fontSize: '0.8rem' }}>{medicine.category}</span>
              {medicine.prescriptionRequired ? (
                <span className="badge badge-rx">
                  <FileText size={12} style={{ marginRight: '4px' }} /> Rx Required
                </span>
              ) : (
                <span className="badge badge-otc">OTC Medicine</span>
              )}
            </div>

            <h1 style={{ fontSize: '2rem', marginBottom: '12px', color: 'var(--text-main)' }}>
              {medicine.name}
            </h1>

            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', marginBottom: '20px' }}>
              <Building2 size={16} />
              <span>Manufacturer: <strong>{medicine.manufacturer}</strong></span>
            </div>

            <p style={{ fontSize: '1rem', color: 'var(--text-muted)', lineHeight: '1.7', marginBottom: '24px' }}>
              {medicine.description || 'Verified authentic pharmaceutical product adhering to high clinical safety standards.'}
            </p>

            <div style={{ background: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-md)', padding: '16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Batch Number</span>
                <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{medicine.batchNumber}</div>
              </div>

              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Expiry Date</span>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Calendar size={14} color="var(--primary)" /> {medicine.expiryDate}
                </div>
              </div>
            </div>
          </div>

          {/* Pricing & Stock Fulfillment Box */}
          <div style={{ background: '#f8fafc', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-lg)', padding: '30px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Price per unit</span>
              <div style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary-dark)', marginBottom: '16px' }}>
                ₹{Number(medicine.price).toFixed(2)}
              </div>

              {/* Stock Status Indicator */}
              <div style={{ marginBottom: '20px' }}>
                {isOutOfStock ? (
                  <div className="alert alert-danger" style={{ marginBottom: 0 }}>
                    <AlertTriangle size={18} /> Out of Stock! Current inventory is 0.
                  </div>
                ) : medicine.stockQuantity <= 15 ? (
                  <div className="alert alert-warning" style={{ marginBottom: 0 }}>
                    <AlertTriangle size={18} /> Low Stock Alert: Only {medicine.stockQuantity} units available!
                  </div>
                ) : (
                  <div className="alert alert-success" style={{ marginBottom: 0 }}>
                    <ShieldCheck size={18} /> In Stock: {medicine.stockQuantity} units available.
                  </div>
                )}
              </div>

              {currentInCartQty > 0 && (
                <div style={{ fontSize: '0.85rem', color: 'var(--secondary)', marginBottom: '14px' }}>
                  You currently have {currentInCartQty} in your cart. (Max remaining: {maxCanAdd})
                </div>
              )}
            </div>

            <div>
              {!isOutOfStock && maxCanAdd > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                    Select Quantity
                  </label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input
                      type="number"
                      min="1"
                      max={maxCanAdd}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, Math.min(Number(e.target.value), maxCanAdd)))}
                      style={{ width: '90px', textAlign: 'center', fontWeight: 700 }}
                    />
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Subtotal: <strong>₹{(Number(medicine.price) * quantity).toFixed(2)}</strong>
                    </span>
                  </div>
                </div>
              )}

              <button
                onClick={handleAddToCart}
                disabled={isOutOfStock || maxCanAdd === 0}
                className="btn btn-primary btn-block btn-lg"
              >
                {added ? (
                  <>
                    <Check size={20} /> Added to Cart!
                  </>
                ) : isOutOfStock ? (
                  'Out of Stock'
                ) : maxCanAdd === 0 ? (
                  'Maximum Stock in Cart'
                ) : (
                  <>
                    <ShoppingCart size={20} /> Add to Cart
                  </>
                )}
              </button>

              {currentInCartQty > 0 && (
                <Link to="/cart" className="btn btn-secondary btn-block" style={{ marginTop: '10px' }}>
                  View Cart & Checkout
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
