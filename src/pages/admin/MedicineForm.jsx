import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import AdminSidebar from '../../components/AdminSidebar';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';

export default function MedicineForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    manufacturer: '',
    category: 'Analgesics',
    prescriptionRequired: false,
    price: '',
    stockQuantity: '',
    expiryDate: '',
    batchNumber: '',
  });

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEdit);
  const [errorMessage, setErrorMessage] = useState('');

  const categories = [
    'Analgesics',
    'Antibiotics',
    'Antihistamines',
    'Cardiovascular',
    'Antidiabetics',
    'Gastrointestinal',
    'Vitamins & Supplements',
    'Dermatological',
  ];

  useEffect(() => {
    if (isEdit) {
      const fetchDetail = async () => {
        try {
          const res = await axiosInstance.get(`/api/medicines/${id}`);
          const data = res.data;
          setFormData({
            name: data.name || '',
            description: data.description || '',
            manufacturer: data.manufacturer || '',
            category: data.category || 'Analgesics',
            prescriptionRequired: Boolean(data.prescriptionRequired),
            price: data.price || '',
            stockQuantity: data.stockQuantity || '',
            expiryDate: data.expiryDate || '',
            batchNumber: data.batchNumber || '',
          });
        } catch (err) {
          console.error('Failed to load medicine for editing:', err);
          setErrorMessage('Could not load formulation details.');
        } finally {
          setFetching(false);
        }
      };
      fetchDetail();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');

    const payload = {
      ...formData,
      price: parseFloat(formData.price),
      stockQuantity: parseInt(formData.stockQuantity, 10),
    };

    try {
      if (isEdit) {
        await axiosInstance.put(`/api/medicines/${id}`, payload);
      } else {
        await axiosInstance.post('/api/medicines', payload);
      }
      navigate('/admin/medicines');
    } catch (err) {
      console.error('Form submit error:', err);
      setErrorMessage(err.response?.data?.message || 'Failed to save medicine formulation.');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="admin-layout">
        <AdminSidebar />
        <main className="admin-body" style={{ textAlign: 'center', padding: '60px 0' }}>
          Loading formulation data...
        </main>
      </div>
    );
  }

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-body">
        <div style={{ maxWidth: '800px' }}>
          <Link to="/admin/medicines" className="btn btn-secondary btn-sm" style={{ marginBottom: '20px' }}>
            <ArrowLeft size={16} /> Back to Catalog
          </Link>

          <h1 style={{ fontSize: '1.85rem', marginBottom: '8px' }}>
            {isEdit ? 'Edit Formulation' : 'Add New Pharmaceutical Formulation'}
          </h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            Register verified pharmaceutical specifications, pricing, and initial batch allocation
          </p>

          {errorMessage && (
            <div className="alert alert-danger" style={{ marginBottom: '20px' }}>
              <AlertCircle size={18} />
              <span>{errorMessage}</span>
            </div>
          )}

          <div className="card" style={{ padding: '30px' }}>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                    Medicine Name *
                  </label>
                  <input
                    type="text"
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. Paracetamol 500mg"
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                    Therapeutic Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    style={{ width: '100%' }}
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                    Manufacturer *
                  </label>
                  <input
                    type="text"
                    required
                    name="manufacturer"
                    value={formData.manufacturer}
                    onChange={handleChange}
                    placeholder="e.g. Apothecary Pharma Ltd"
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                    Batch Number (Unique) *
                  </label>
                  <input
                    type="text"
                    required
                    name="batchNumber"
                    value={formData.batchNumber}
                    onChange={handleChange}
                    placeholder="e.g. BATCH-PCM-2026A"
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '18px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                    Unit Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="12.50"
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    name="stockQuantity"
                    value={formData.stockQuantity}
                    onChange={handleChange}
                    placeholder="100"
                    style={{ width: '100%' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                    Expiry Date *
                  </label>
                  <input
                    type="date"
                    required
                    name="expiryDate"
                    value={formData.expiryDate}
                    onChange={handleChange}
                    style={{ width: '100%' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Clinical Description
                </label>
                <textarea
                  rows="3"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Clinical indications, dosage notes, warnings..."
                  style={{ width: '100%' }}
                />
              </div>

              <div style={{ marginBottom: '28px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <input
                  type="checkbox"
                  id="rxReq"
                  name="prescriptionRequired"
                  checked={formData.prescriptionRequired}
                  onChange={handleChange}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="rxReq" style={{ fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer' }}>
                  Prescription Required (Rx Controlled Substance)
                </label>
              </div>

              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" disabled={loading} className="btn btn-primary btn-lg">
                  <Save size={18} />
                  {loading ? 'Saving Formulation...' : isEdit ? 'Update Formulation' : 'Create Formulation'}
                </button>
                <Link to="/admin/medicines" className="btn btn-secondary btn-lg">
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
