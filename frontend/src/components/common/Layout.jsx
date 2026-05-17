import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import './Layout.css';

const NAV = {
  client: [
    { to: '/client', label: 'Dashboard', icon: '🏠', end: true },
    { to: '/client/orders', label: 'My Orders', icon: '📦' },
    { to: '/client/orders/new', label: 'New Order', icon: '➕' },
    { to: '/client/map', label: 'Live Map', icon: '🗺️' },
  ],
  transporter: [
    { to: '/transporter', label: 'Dashboard', icon: '🏠', end: true },
    { to: '/transporter/orders', label: 'Assigned Orders', icon: '📋' },
    { to: '/transporter/fleet', label: 'My Fleet', icon: '🚛' },
    { to: '/transporter/map', label: 'Position Map', icon: '🗺️' },
  ],
  admin: [
    { to: '/admin', label: 'Analytics', icon: '📊', end: true },
    { to: '/admin/orders', label: 'All Orders', icon: '📋' },
    { to: '/admin/validation', label: 'Validation', icon: '✅' },
    { to: '/admin/map', label: 'Map Overview', icon: '🗺️' },
  ],
};

export default function Layout({ role }) {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">🚛 TransportHub</div>
        <div className="sidebar-role">{role}</div>
        <nav className="sidebar-nav">
          {NAV[role]?.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
              <span className="nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-user">
          <div className="user-avatar">{user?.first_name?.[0] || user?.username?.[0] || '?'}</div>
          <div className="user-info">
            <div className="user-name">{user?.first_name || user?.username}</div>
            <div className="user-email">{user?.email}</div>
          </div>
          <button onClick={handleLogout} className="logout-btn" title="Logout">⏻</button>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
