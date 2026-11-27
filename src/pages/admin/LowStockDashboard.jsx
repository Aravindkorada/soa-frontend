import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import AdminSidebar from '../../components/AdminSidebar';
import { AlertTriangle, Plus, CheckCircle } from 'lucide-react';

export default function LowStockDashboard() {
  const [lowStockMeds, setLowStockMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [threshold, setThreshold] = useState(15);
  const [message, setMessage] = useState('');

  const fetchLowStock = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get(`/api/medicines/low-stock?threshold=${threshold}`);
      setLowStockMeds(res.data);
    } catch (err) {
      console.error('Failed to load low stock medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLowStock();
  }, [threshold]);

  const handleRestock = async (id, name, currentStock, addedQty = 50) => {
    try {
      const newQty = currentStock + addedQty;
      await axiosInstance.patch(`/api/medicines/${id}/stock`, {
        stockQuantity: newQty,
      });
      setMessage(`Successfully restocked "${name}": ${currentStock} &rarr; ${newQty} units`);
      fetchLowStock();
    } catch (err) {
      alert('Failed to restock: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <AlertTriangle size={24} color="#d97706" /> Critical Low Stock Dashboard
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>
              Proactively monitor depleted formulations and initiate bulk replenishment
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>Threshold:</span>
            <select
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              style={{ padding: '6px 12px' }}
            >
              <option value="10">&le; 10 units</option>
              <option value="15">&le; 15 units (Standard)</option>
              <option value="25">&le; 25 units</option>
              <option value="50">&le; 50 units</option>
            </select>
          </div>
        </div>

        {message && (
          <div className="alert alert-success" style={{ marginBottom: '20px' }}>
            <CheckCircle size={18} />
            <span dangerouslySetInnerHTML={{ __html: message }} />
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-muted)' }}>
            Inspecting inventory thresholds...
          </div>
        ) : lowStockMeds.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
            <CheckCircle size={48} color="var(--success)" style={{ margin: '0 auto 16px auto' }} />
            <h3>Inventory Levels Healthy!</h3>
            <p style={{ color: 'var(--text-muted)' }}>
              There are currently no medicines with stock below {threshold} units.
            </p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Depleted Formulation</th>
                  <th>Therapeutic Category</th>
                  <th>Batch Ref</th>
                  <th>Current Stock</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Replenishment Action</th>
                </tr>
              </thead>
              <tbody>
                {lowStockMeds.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <strong>{m.name}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.manufacturer}</div>
                    </td>
                    <td>{m.category}</td>
                    <td>
                      <code>{m.batchNumber}</code>
                    </td>
                    <td>
                      <strong style={{ color: m.stockQuantity === 0 ? 'var(--danger)' : '#d97706', fontSize: '1.05rem' }}>
                        {m.stockQuantity} units
                      </strong>
                    </td>
                    <td>
                      <span className={`badge ${m.stockQuantity === 0 ? 'badge-out-of-stock' : 'badge-low-stock'}`}>
                        {m.stockStatus}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        onClick={() => handleRestock(m.id, m.name, m.stockQuantity, 50)}
                        className="btn btn-primary btn-sm"
                      >
                        <Plus size={14} /> Quick Replenish (+50 units)
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
