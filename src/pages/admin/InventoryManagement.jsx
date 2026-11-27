import React, { useEffect, useState } from 'react';
import axiosInstance from '../../api/axiosInstance';
import AdminSidebar from '../../components/AdminSidebar';
import { Boxes, Plus, Minus, CheckCircle, AlertTriangle, Search } from 'lucide-react';

export default function InventoryManagement() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState('');

  const fetchInventory = async () => {
    try {
      const res = await axiosInstance.get('/api/medicines');
      setMedicines(res.data);
    } catch (err) {
      console.error('Failed to load inventory:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleQuickAdjust = async (id, name, currentStock, delta) => {
    const newStock = Math.max(0, currentStock + delta);
    try {
      await axiosInstance.patch(`/api/medicines/${id}/stock`, {
        stockQuantity: newStock,
      });
      setMessage(`Stock for "${name}" updated: ${currentStock} &rarr; ${newStock}`);
      fetchInventory();
    } catch (err) {
      alert('Failed to update stock: ' + (err.response?.data?.message || err.message));
    }
  };

  const totalStockUnits = medicines.reduce((acc, m) => acc + (m.stockQuantity || 0), 0);
  const totalValuation = medicines.reduce((acc, m) => acc + (Number(m.price) * (m.stockQuantity || 0)), 0);

  const filtered = medicines.filter((m) =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.batchNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-body">
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '4px' }}>Warehouse Inventory Operations</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Real-time stock level monitoring and fast supply adjustment
          </p>
        </div>

        {message && (
          <div className="alert alert-success" style={{ marginBottom: '20px' }}>
            <CheckCircle size={18} />
            <span dangerouslySetInnerHTML={{ __html: message }} />
          </div>
        )}

        {/* Valuation and Summary Bar */}
        <div className="grid grid-cols-2" style={{ marginBottom: '24px' }}>
          <div className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
              <Boxes size={26} color="var(--primary)" />
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Warehoused Units</span>
              <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{totalStockUnits}</div>
            </div>
          </div>

          <div className="card" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{ background: 'var(--success-light)', padding: '12px', borderRadius: 'var(--radius-md)' }}>
              <Boxes size={26} color="var(--success)" />
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Total Inventory Valuation</span>
              <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary-dark)' }}>
                ₹{totalValuation.toFixed(2)}
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="card" style={{ marginBottom: '24px', padding: '16px' }}>
          <div style={{ position: 'relative', maxWidth: '400px' }}>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search formulations..."
              style={{ width: '100%', paddingLeft: '38px' }}
            />
            <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
            Loading warehouse stock...
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Batch Ref</th>
                  <th>Unit Valuation</th>
                  <th>Current Stock</th>
                  <th>Total Asset Value</th>
                  <th style={{ textAlign: 'right' }}>Quick Restock / Adjust</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => {
                  const isLow = m.stockQuantity <= 15;
                  const itemValue = Number(m.price) * m.stockQuantity;

                  return (
                    <tr key={m.id}>
                      <td>
                        <strong>{m.name}</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{m.category}</div>
                      </td>
                      <td>
                        <code>{m.batchNumber}</code>
                      </td>
                      <td>₹{Number(m.price).toFixed(2)}</td>
                      <td>
                        <span className={`badge ${m.stockQuantity === 0 ? 'badge-out-of-stock' : isLow ? 'badge-low-stock' : 'badge-in-stock'}`}>
                          {m.stockQuantity} units
                        </span>
                      </td>
                      <td style={{ fontWeight: 700 }}>
                        ₹{itemValue.toFixed(2)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '6px' }}>
                          <button
                            onClick={() => handleQuickAdjust(m.id, m.name, m.stockQuantity, -5)}
                            disabled={m.stockQuantity < 5}
                            className="btn btn-secondary btn-sm"
                            title="Subtract 5 units"
                          >
                            -5
                          </button>
                          <button
                            onClick={() => handleQuickAdjust(m.id, m.name, m.stockQuantity, +10)}
                            className="btn btn-secondary btn-sm"
                            title="Add 10 units"
                          >
                            +10
                          </button>
                          <button
                            onClick={() => handleQuickAdjust(m.id, m.name, m.stockQuantity, +50)}
                            className="btn btn-primary btn-sm"
                            title="Restock Batch (+50 units)"
                          >
                            +50 Batch
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
