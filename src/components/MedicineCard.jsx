import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Check, AlertCircle, FileText, Calendar } from 'lucide-react';

export default function MedicineCard({ medicine }) {
  const { addToCart, cartItems } = useCart();
  const [addedAnimation, setAddedAnimation] = useState(false);

  const isOutOfStock = medicine.stockQuantity <= 0;
  const isLowStock = medicine.stockQuantity > 0 && medicine.stockQuantity <= 15;

  const inCart = cartItems.find((item) => item.id === medicine.id);
  const currentInCartQty = inCart ? inCart.quantity : 0;
  const canAddMore = currentInCartQty < medicine.stockQuantity;

  const handleAdd = () => {
    if (!canAddMore) return;
    const ok = addToCart(medicine, 1);
    if (ok) {
      setAddedAnimation(true);
      setTimeout(() => setAddedAnimation(false), 1200);
    }
  };

  const getStockBadge = () => {
    if (isOutOfStock) {
      return <span className="badge badge-out-of-stock">Out of Stock</span>;
    }
    if (isLowStock) {
      return (
        <span className="badge badge-low-stock" title={`Only ${medicine.stockQuantity} remaining`}>
          Low Stock ({medicine.stockQuantity})
        </span>
      );
    }
    return (
      <span className="badge badge-in-stock">
        In Stock ({medicine.stockQuantity})
      </span>
    );
  };

  return (
    <div className="card card-hover med-card">
      <div className="med-card-header">
        <span className="med-category">{medicine.category}</span>
        <div>{getStockBadge()}</div>
      </div>

      <h3 className="med-name">
        <Link to={`/medicines/${medicine.id}`} style={{ color: 'inherit' }}>
          {medicine.name}
        </Link>
      </h3>

      <div className="med-mfg">{medicine.manufacturer}</div>

      <p className="med-desc">{medicine.description || 'Verified pharmaceutical formulation.'}</p>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '14px' }}>
        {medicine.prescriptionRequired ? (
          <span className="badge badge-rx" title="Prescription Required">
            <FileText size={12} style={{ marginRight: '3px' }} /> Rx Required
          </span>
        ) : (
          <span className="badge badge-otc" title="Over the Counter">
            OTC
          </span>
        )}

        {medicine.expiryDate && (
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={13} />
            Exp: {medicine.expiryDate}
          </span>
        )}
      </div>

      <div className="med-card-footer">
        <div>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Unit Price</span>
          <div className="med-price">₹{Number(medicine.price).toFixed(2)}</div>
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <Link to={`/medicines/${medicine.id}`} className="btn btn-secondary btn-sm">
            Details
          </Link>

          <button
            onClick={handleAdd}
            disabled={isOutOfStock || !canAddMore}
            className={`btn btn-sm ${addedAnimation ? 'btn-secondary' : 'btn-primary'}`}
            title={!canAddMore ? 'Max stock reached in cart' : 'Add to Cart'}
          >
            {addedAnimation ? (
              <>
                <Check size={14} color="var(--success)" /> Added
              </>
            ) : (
              <>
                <ShoppingCart size={14} /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
