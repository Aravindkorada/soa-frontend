import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../api/axiosInstance';
import MedicineCard from '../components/MedicineCard';
import { ShieldCheck, Zap, RefreshCw, ArrowRight, Pill, Layers } from 'lucide-react';

export default function Home() {
  const [featuredMedicines, setFeaturedMedicines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const res = await axiosInstance.get('/api/medicines');
        // display top 6
        setFeaturedMedicines(res.data.slice(0, 6));
      } catch (err) {
        console.error('Failed to load medicines on home page:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMedicines();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-inner">
            <span style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              background: 'rgba(255,255,255,0.15)',
              padding: '6px 14px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.85rem',
              fontWeight: 600,
              marginBottom: '20px',
              backdropFilter: 'blur(8px)'
            }}>
              <ShieldCheck size={16} /> Enterprise Microservices Architecture
            </span>
            <h1>High-Precision E-Pharmaceutical Supply Chain Platform</h1>
            <p>
              Apothecary Express eliminates overselling with transaction-safe atomic inventory reductions, real-time Eureka service discovery, and automated order fulfillment orchestration.
            </p>
            <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <Link to="/medicines" className="btn btn-primary btn-lg" style={{ background: '#ffffff', color: 'var(--primary-dark)' }}>
                Browse Catalog <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn btn-secondary btn-lg" style={{ background: 'rgba(255,255,255,0.15)', color: '#ffffff', borderColor: 'rgba(255,255,255,0.3)' }}>
                Demo Access Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Architecture Features */}
      <section className="container" style={{ marginBottom: '50px' }}>
        <div className="grid grid-cols-3">
          <div className="card" style={{ display: 'flex', gap: '16px' }}>
            <div style={{ background: 'var(--primary-light)', padding: '12px', borderRadius: 'var(--radius-md)', height: 'fit-content' }}>
              <Zap size={24} color="var(--primary)" />
            </div>
            <div>
              <h4 style={{ marginBottom: '6px' }}>Atomic Concurrency Guard</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Guaranteed safe inventory reduction directly at database level prevents simultaneous overselling and negative stock.
              </p>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', gap: '16px' }}>
            <div style={{ background: 'var(--secondary-light)', padding: '12px', borderRadius: 'var(--radius-md)', height: 'fit-content' }}>
              <Layers size={24} color="var(--secondary)" />
            </div>
            <div>
              <h4 style={{ marginBottom: '6px' }}>Spring Cloud Microservices</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Independent Eureka-registered services: API Gateway, User Service, Medicine Service, and Order Service.
              </p>
            </div>
          </div>

          <div className="card" style={{ display: 'flex', gap: '16px' }}>
            <div style={{ background: 'var(--success-light)', padding: '12px', borderRadius: 'var(--radius-md)', height: 'fit-content' }}>
              <RefreshCw size={24} color="var(--success)" />
            </div>
            <div>
              <h4 style={{ marginBottom: '6px' }}>Compensating Rollbacks</h4>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                Order cancellations and mid-transaction fulfillment failures automatically restore allocated stock seamlessly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Medicines Section */}
      <section className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '6px' }}>Featured Medicines</h2>
            <p style={{ color: 'var(--text-muted)' }}>Verified pharmaceutical inventory ready for immediate fulfillment</p>
          </div>
          <Link to="/medicines" className="btn btn-secondary btn-sm">
            View All Catalog <ArrowRight size={14} />
          </Link>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            Loading pharmaceutical catalog...
          </div>
        ) : (
          <div className="grid grid-cols-3">
            {featuredMedicines.map((med) => (
              <MedicineCard key={med.id} medicine={med} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
