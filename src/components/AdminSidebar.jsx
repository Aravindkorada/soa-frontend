import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Pill, 
  PlusCircle, 
  Boxes, 
  AlertTriangle, 
  ShoppingBag, 
  Users 
} from 'lucide-react';

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-title">Management</div>
      <ul className="sidebar-nav">
        <li>
          <NavLink to="/admin" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/medicines" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Pill size={18} />
            <span>Medicines</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/medicines/add" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <PlusCircle size={18} />
            <span>Add Medicine</span>
          </NavLink>
        </li>
      </ul>

      <div className="admin-sidebar-title" style={{ marginTop: '24px' }}>Supply Chain</div>
      <ul className="sidebar-nav">
        <li>
          <NavLink to="/admin/inventory" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Boxes size={18} />
            <span>Inventory</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/low-stock" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <AlertTriangle size={18} color="#f59e0b" />
            <span>Low Stock Alerts</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/orders" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <ShoppingBag size={18} />
            <span>Customer Orders</span>
          </NavLink>
        </li>
        <li>
          <NavLink to="/admin/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
            <Users size={18} />
            <span>Users & Roles</span>
          </NavLink>
        </li>
      </ul>
    </aside>
  );
}
