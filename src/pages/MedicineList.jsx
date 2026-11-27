import React, { useEffect, useState } from 'react';
import axiosInstance from '../api/axiosInstance';
import MedicineCard from '../components/MedicineCard';
import { Search, Filter, RotateCcw, Pill } from 'lucide-react';

export default function MedicineList() {
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [stockFilter, setStockFilter] = useState('ALL');

  const categories = [
    'ALL',
    'Analgesics',
    'Antibiotics',
    'Antihistamines',
    'Cardiovascular',
    'Antidiabetics',
    'Gastrointestinal',
  ];

  const fetchMedicines = async () => {
    setLoading(true);
    try {
      let url = '/api/medicines';
      if (searchTerm.trim()) {
        url = `/api/medicines/search?name=${encodeURIComponent(searchTerm.trim())}`;
      } else if (selectedCategory !== 'ALL') {
        url = `/api/medicines?category=${encodeURIComponent(selectedCategory)}`;
      }
      const res = await axiosInstance.get(url);
      setMedicines(res.data);
    } catch (err) {
      console.error('Error fetching medicines:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedicines();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMedicines();
  };

  const handleReset = () => {
    setSearchTerm('');
    setSelectedCategory('ALL');
    setStockFilter('ALL');
  };

  // Filter based on stock selection
  const filteredMedicines = medicines.filter((m) => {
    if (stockFilter === 'IN_STOCK') return m.stockQuantity > 0;
    if (stockFilter === 'LOW_STOCK') return m.stockQuantity > 0 && m.stockQuantity <= 15;
    if (stockFilter === 'OUT_OF_STOCK') return m.stockQuantity <= 0;
    return true;
  });

  return (
    <div className="container">
      {/* Search and Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '8px' }}>Pharmaceutical Medicine Catalog</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Browse genuine pharmaceutical inventory with real-time stock verification
        </p>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="card" style={{ marginBottom: '32px', padding: '20px' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '14px', flexWrap: 'wrap', marginBottom: '18px' }}>
          <div style={{ flex: '1', minWidth: '260px', position: 'relative' }}>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by medicine name (e.g. Paracetamol, Amoxicillin)..."
              style={{ width: '100%', paddingLeft: '40px' }}
            />
            <Search size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '12px' }} />
          </div>

          <button type="submit" className="btn btn-primary">
            Search
          </button>

          <button type="button" onClick={handleReset} className="btn btn-secondary" title="Reset Filters">
            <RotateCcw size={16} /> Reset
          </button>
        </form>

        {/* Categories Bar */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginRight: '4px' }}>
            Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory(cat);
              }}
              className={`btn btn-sm ${selectedCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Stock Filter Pills */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--border-color)' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginRight: '4px' }}>
            Stock Status:
          </span>
          {[
            { key: 'ALL', label: 'All Items' },
            { key: 'IN_STOCK', label: 'In Stock' },
            { key: 'LOW_STOCK', label: 'Low Stock (<15)' },
            { key: 'OUT_OF_STOCK', label: 'Out of Stock' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setStockFilter(item.key)}
              className={`btn btn-sm ${stockFilter === item.key ? 'btn-secondary' : ''}`}
              style={{
                borderRadius: 'var(--radius-full)',
                fontWeight: stockFilter === item.key ? 700 : 500,
                borderColor: stockFilter === item.key ? 'var(--primary)' : 'var(--border-color)',
                color: stockFilter === item.key ? 'var(--primary-dark)' : 'var(--text-muted)'
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Medicines Results Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
          Loading medicines from inventory service...
        </div>
      ) : filteredMedicines.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
          <Pill size={40} color="var(--text-muted)" style={{ margin: '0 auto 16px auto' }} />
          <h3>No medicines found matching your criteria</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>Try adjusting your search keyword or selected filters.</p>
          <button onClick={handleReset} className="btn btn-secondary btn-sm">
            Clear all filters
          </button>
        </div>
      ) : (
        <div>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Showing <strong>{filteredMedicines.length}</strong> medicines
          </div>
          <div className="grid grid-cols-3">
            {filteredMedicines.map((med) => (
              <MedicineCard key={med.id} medicine={med} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
