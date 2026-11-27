import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosInstance from '../../api/axiosInstance';
import AdminSidebar from '../../components/AdminSidebar';
import { 
  Pill, 
  Users, 
  ShoppingBag, 
  AlertTriangle, 
  TrendingUp, 
  Clock, 
  ArrowRight, 
  CheckCircle2, 
  Boxes 
} from 'lucide-react';

export default function AdminDashboard() {
  const [metrics, setMetrics] = useState({
    totalMedicines: 0,
    totalUsers: 0,
    totalOrders: 0,
    pendingOrders: 0,
    lowStockCount: 0,
    totalRevenue: 0,
  });

  const [lowStockList, setLowStockList] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const [medsRes, usersRes, ordersRes, metricsRes, lowStockRes] = await Promise.all([
        axiosInstance.get('/api/medicines'),
        axiosInstance.get('/api/users'),
        axiosInstance.get('/api/orders/admin/all'),
        axiosInstance.get('/api/orders/admin/metrics'),
        axiosInstance.get('/api/medicines/low-stock?threshold=15'),
      ]);

      const meds = medsRes.data;
      const lowCount = meds.filter((m) => m.stockQuantity <= 15).length;

      setMetrics({
        totalMedicines: meds.length,
        totalUsers: usersRes.data.length,
        totalOrders: metricsRes.data.totalOrders,
        pendingOrders: metricsRes.data.pendingOrders + metricsRes.data.processingOrders,
        lowStockCount: lowCount,
        totalRevenue: metricsRes.data.totalRevenue,
      });

      setLowStockList(lowStockRes.data.slice(0, 5));
      setRecentOrders(ordersRes.data.slice(0, 5));
    } catch (err) {
      console.error('Error fetching admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="admin-layout">
      <AdminSidebar />

      <main className="admin-body">
        <div style={{ marginBottom: '28px' }}>
          <h1 style={{ fontSize: '1.85rem', marginBottom: '6px' }}>Executive Supply Chain Dashboard</h1>
          <p style={{ color: 'var(--text-muted)' }}>
            Real-time multi-service telemetry, inventory health, and fulfillment throughput
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            Aggregating platform metrics from microservices...
          </div>
        ) : (
          <>
            {/* KPI Metric Cards */}
            <div className="grid grid-cols-3" style={{ marginBottom: '32px' }}>
              <div className="stat-card">
                <div className="stat-icon" style={{ background: 'var(--primary-light)', color: 'var(--primary)' }}>
                  <Pill size={24} />
                </div>
                <div className="stat-info">
                  <div className="stat-value">{metrics.totalMedicines}</div>
                  <div className="stat-label">Active Formulations</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon" style={{ background: 'var(--secondary-light)', color: 'var(--secondary)' }}>
                  <ShoppingBag size={24} />
                </div>
                <div className="stat-info">
                  <div className="stat-value">{metrics.totalOrders}</div>
                  <div className="stat-label">Lifetime Orders</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
                  <AlertTriangle size={24} />
                </div>
                <div className="stat-info">
                  <div className="stat-value">{metrics.lowStockCount}</div>
                  <div className="stat-label">Low Stock Alerts (&le;15)</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon" style={{ background: 'var(--success-light)', color: 'var(--success)' }}>
                  <TrendingUp size={24} />
                </div>
                <div className="stat-info">
                  <div className="stat-value">₹{Number(metrics.totalRevenue).toFixed(2)}</div>
                  <div className="stat-label">Active Gross Revenue</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon" style={{ background: '#e0e7ff', color: '#4f46e5' }}>
                  <Clock size={24} />
                </div>
                <div className="stat-info">
                  <div className="stat-value">{metrics.pendingOrders}</div>
                  <div className="stat-label">Orders Pending Dispatch</div>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon" style={{ background: '#f1f5f9', color: '#475569' }}>
                  <Users size={24} />
                </div>
                <div className="stat-info">
                  <div className="stat-value">{metrics.totalUsers}</div>
                  <div className="stat-label">Registered Accounts</div>
                </div>
              </div>
            </div>

            {/* Two Column Layout: Low Stock and Recent Orders */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))', gap: '28px' }}>
              {/* Critical Low Stock Medicines */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <AlertTriangle size={18} color="#d97706" /> Low Stock Monitoring
                  </h3>
                  <Link to="/admin/low-stock" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    View All &rarr;
                  </Link>
                </div>

                {lowStockList.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                    All medicine stocks are healthy (&gt; 15 units).
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Medicine</th>
                          <th>Category</th>
                          <th>Current Stock</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {lowStockList.map((m) => (
                          <tr key={m.id}>
                            <td>
                              <strong>{m.name}</strong>
                            </td>
                            <td>{m.category}</td>
                            <td>
                              <strong style={{ color: m.stockQuantity === 0 ? 'var(--danger)' : '#d97706' }}>
                                {m.stockQuantity} units
                              </strong>
                            </td>
                            <td>
                              <span className={`badge ${m.stockQuantity === 0 ? 'badge-out-of-stock' : 'badge-low-stock'}`}>
                                {m.stockStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Recent Customer Orders */}
              <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ShoppingBag size={18} color="var(--secondary)" /> Recent Customer Orders
                  </h3>
                  <Link to="/admin/orders" style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    Manage All &rarr;
                  </Link>
                </div>

                {recentOrders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                    No customer orders received yet.
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Customer ID</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.map((ord) => (
                          <tr key={ord.id}>
                            <td>
                              <strong style={{ color: 'var(--primary-dark)' }}>#{ord.id}</strong>
                            </td>
                            <td>User #{ord.userId}</td>
                            <td>₹{Number(ord.totalAmount).toFixed(2)}</td>
                            <td>
                              <span className="badge badge-otc">{ord.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
