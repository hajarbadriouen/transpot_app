import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { ordersAPI } from '../../services/api';

const COLORS = { delivered: '#1D9E75', in_transit: '#378ADD', assigned: '#5B6EF5', pending: '#EF9F27', cancelled: '#E05050', validated: '#9B59B6' };
const WEEKLY = [
  { day: 'Mon', orders: 18 }, { day: 'Tue', orders: 24 }, { day: 'Wed', orders: 20 },
  { day: 'Thu', orders: 31 }, { day: 'Fri', orders: 28 }, { day: 'Sat', orders: 35 }, { day: 'Sun', orders: 22 },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState({ total: 0, by_status: [] });

  useEffect(() => {
    ordersAPI.stats().then(res => setStats(res.data)).catch(() => {});
  }, []);

  const pieData = stats.by_status.map(s => ({ name: s.status.replace('_', ' '), value: s.count, color: COLORS[s.status] || '#aaa' }));
  const deliveryRate = stats.total > 0 ? Math.round((stats.by_status.find(s => s.status === 'delivered')?.count || 0) / stats.total * 100) : 0;

  return (
    <div className="page-container">
      <h1 className="page-title">Analytics & overview 📊</h1>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
        <div className="stat-card"><div className="stat-value">{stats.total}</div><div className="stat-label">Total orders</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: '#1D9E75' }}>{deliveryRate}%</div><div className="stat-label">Delivery rate</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: '#378ADD' }}>{stats.by_status.find(s => s.status === 'in_transit')?.count || 0}</div><div className="stat-label">Active routes</div></div>
        <div className="stat-card"><div className="stat-value" style={{ color: '#EF9F27' }}>{stats.by_status.find(s => s.status === 'pending')?.count || 0}</div><div className="stat-label">Pending validation</div></div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 8 }}>
        <div className="card">
          <h2 className="section-title">Orders this week</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={WEEKLY}>
              <XAxis dataKey="day" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip />
              <Bar dataKey="orders" fill="#378ADD" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <h2 className="section-title">Status breakdown</h2>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-text">No data yet</div>
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 0 }}>
        <h2 className="section-title">Top routes</h2>
        {[
          { route: 'Casablanca → Rabat', count: 34 },
          { route: 'Tanger → Kenitra', count: 21 },
          { route: 'Fès → Marrakech', count: 18 },
          { route: 'Rabat → Agadir', count: 14 },
        ].map(r => (
          <div key={r.route} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '0.5px solid #eee', fontSize: 13 }}>
            <span>{r.route}</span><strong>{r.count} orders</strong>
          </div>
        ))}
      </div>
    </div>
  );
}
