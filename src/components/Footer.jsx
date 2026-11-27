import React from 'react';
import { Pill, Shield, Activity, Lock } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-inner">
          <div style={{ maxWidth: '400px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', color: '#fff', fontWeight: 700, fontSize: '1.2rem' }}>
              <Pill size={20} color="var(--primary)" />
              <span>Apothecary Express</span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: '1.6', color: '#94a3b8' }}>
              Enterprise E-Pharmaceutical Supply Chain & Order Fulfillment platform powered by Spring Cloud Microservices, Eureka, and high-concurrency atomic stock validation.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '40px', flexWrap: 'wrap' }}>
            <div>
              <h5 style={{ color: '#f8fafc', marginBottom: '12px', fontSize: '0.9rem' }}>Architecture</h5>
              <ul style={{ listStyle: 'none', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <li>Eureka Discovery (Port 8761)</li>
                <li>API Gateway (Port 8080)</li>
                <li>User Service (Port 8081)</li>
                <li>Medicine Service (Port 8082)</li>
                <li>Order Service (Port 8083)</li>
              </ul>
            </div>

            <div>
              <h5 style={{ color: '#f8fafc', marginBottom: '12px', fontSize: '0.9rem' }}>Security & Safety</h5>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Lock size={14} color="#38bdf8" /> JWT Role-Based Auth
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Shield size={14} color="#34d399" /> Atomic Stock Reductions
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Activity size={14} color="#818cf8" /> Compensating Rollbacks
                </span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '32px', paddingTop: '20px', borderTop: '1px solid #1e293b', textAlign: 'center', fontSize: '0.8rem', color: '#64748b' }}>
          &copy; {new Date().getFullYear()} Apothecary Express Platform. Fictional demo application. Not a real pharmacy.
        </div>
      </div>
    </footer>
  );
}
