import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import AdminSidebar from '../../components/AdminSidebar';
import { 
  Pill, 
  Plus, 
  Edit, 
  Trash2, 
  Search, 
  RotateCcw, 
  Boxes, 
  AlertCircle, 
  CheckCircle,
  X 
} from 'lucide-react';

export default function ManageMedicines() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  // Stock edit modal state
  const [stockModalMed, setStockModalMed] = useState(null);
  const [newStockVal, setNewStockVal] = useState('');

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get('/api/medicines');
      setMedicines(res.data);
    } catch (err) {
      console.error('Failed to load medicines:', err);
      setErrorMessage('Could not load medicines from Medicine Service.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, []);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Are you sure you want to delete formulation "${name}"?`)) return;
    try {
      await axiosInstance.delete(`/api/medicines/${id}`);
      setMessage(`Deleted "${name}" successfully.`);
      fetchMedicines();
    } catch (err) {
      setErrorMessage(err.response?.data?.message || 'Failed to delete medicine.');
    }
  };

  const handleStockUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!stockModalMed) return;
    const qty = parseInt(newStockVal, 10);
    if (isNaN(qty) || qty < 0) {
      alert('Stock quantity must be a non-negative number.');
      return;
    }

    try {
      await axiosInstance.patch(`/api/medicines/${stockModalMed.id}/stock`, {
        stockQuantity: qty,
      });
      setMessage(`Stock for "${stockModalMed.name}" updated to ${qty}.`);
      setStockModalMed(null);
      fetchMedicines();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update stock.');
    }
  };

  const filtered = medicines.filter((m) =>
    m.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.manufacturer.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.batchNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-body">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem', marginBottom: '4px' }}>Manage Pharmaceutical Catalog</h1>
            <p style={{ color: 'var(--text-muted)' }}>Configure drug pricing, active inventory, and batches</p>
          </div>

          <Link to="/admin/medicines/add" className="btn btn-primary">
            <Plus size={18} /> Add New Medicine
          </Link>
        </div>

        {message && (
          <div className="alert alert-success">
            <CheckCircle size={18} />
            <span>{message}</span>
          </div>
        )}

        {errorMessage && (
          <div className="alert alert-danger">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Search Bar */}
        <div className="card" style={{ marginBottom: '24px', padding: '16px' }}>
          <div style={{ position: 'relative', maxWidth: '460px' }}>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter by name, category, manufacturer or batch..."
              style={{ width: '100%', paddingLeft: '38px' }}
            />
            <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '12px', top: '12px' }} />
          </div>
        </div>

        {/* Medicines Table */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-muted)' }}>
            Loading medicine catalog...
          </div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
            <p style={{ color: 'var(--text-muted)' }}>No medicines match your filter.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Drug Name</th>
                  <th>Category</th>
                  <th>Batch / Expiry</th>
                  <th>Price</th>
                  <th>Stock Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <strong>{m.name}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {m.manufacturer} {m.prescriptionRequired && <span className="badge badge-rx" style={{ fontSize: '0.7rem' }}>Rx</span>}
                      </div>
                    </td>
                    <td>{m.category}</td>
                    <td style={{ fontSize: '0.85rem' }}>
                      <code>{m.batchNumber}</code>
                      <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Exp: {m.expiryDate}</div>
                    </td>
                    <td style={{ fontWeight: 700 }}>₹{Number(m.price).toFixed(2)}</td>
                    <td>
                      <span className={`badge ${m.stockQuantity === 0 ? 'badge-out-of-stock' : m.stockQuantity <= 15 ? 'badge-low-stock' : 'badge-in-stock'}`}>
                        {m.stockQuantity} in stock
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          onClick={() => {
                            setStockModalMed(m);
                            setNewStockVal(m.stockQuantity);
                          }}
                          className="btn btn-secondary btn-sm"
                          title="Adjust Stock Quantity"
                        >
                          <Boxes size={14} /> Stock
                        </button>

                        <Link to={`/admin/medicines/edit/${m.id}`} className="btn btn-secondary btn-sm" title="Edit Medicine">
                          <Edit size={14} /> Edit
                        </Link>

                        <button
                          onClick={() => handleDelete(m.id, m.name)}
                          className="btn btn-secondary btn-sm"
                          style={{ color: 'var(--danger)' }}
                          title="Delete Medicine"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal: Quick Stock Update */}
        {stockModalMed && (
          <div className="modal-overlay" onClick={() => setStockModalMed(null)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ fontSize: '1.2rem' }}>Adjust Warehouse Stock</h3>
                <button onClick={() => setStockModalMed(null)} style={{ background: 'transparent', padding: '4px' }}>
                  <X size={20} />
                </button>
              </div>

              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                Updating stock for <strong>{stockModalMed.name}</strong> (Current: {stockModalMed.stockQuantity} units)
              </p>

              <form onSubmit={handleStockUpdateSubmit}>
                <div style={{ marginBottom: '20px' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                    New Stock Quantity
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newStockVal}
                    onChange={(e) => setNewStockVal(e.target.value)}
                    style={{ width: '100%', fontSize: '1.1rem', fontWeight: 700 }}
                  />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                  <button type="button" onClick={() => setStockModalMed(null)} className="btn btn-secondary">
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Commit Stock Update
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
