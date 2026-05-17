import React, { useEffect, useState } from 'react';
import { ordersAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';

export default function TransporterDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState({ to_start: 0, ongoing: 0, completed: 0 });
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    ordersAPI.list().then(res => {
      const data = res.data.results || res.data;
      setOrders(data.slice(0, 5));
      setStats({
        to_start: data.filter(o => o.status === 'assigned').length,
        ongoing: data.filter(o => o.status === 'in_transit').length,
        completed: data.filter(o => o.status === 'delivered').length,
      });
    }).catch(() => {});
  }, []);

  return (
    <div className="page-container">
      <h1 className="page-title">Dashboard — {user?.first_name || user?.username} 🚚</h1>
      <div className="stats-grid">
        <div className="stat-card"><div className="stat-value" style={{ color: '#EF9F27' }}>{stats.to_start}</div><div className="stat-label">To start</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: '#378ADD' }}>{stats.ongoing}</div><div className="stat-label">Ongoing</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: '#1D9E75' }}>{stats.completed}</div><div className="stat-label">Completed</div></div>
      </div>
      <h2 className="section-title" style={{ marginTop: 24 }}>Recent assignments</h2>
      <div className="order-list">
        {orders.map(o => (
          <div key={o.id} className="order-card">
            <div className="order-card-left">
              <div className="order-number">{o.order_number}</div>
              <div className="order-route">{o.departure_city} → {o.destination_city}</div>
              <div className="order-meta">{o.merchandise_type} · {o.quantity_kg} kg · Client: {o.client_name}</div>
            </div>
            <span className="badge badge-info">{o.status.replace('_', ' ')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
