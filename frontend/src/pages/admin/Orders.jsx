import React, { useEffect, useState } from 'react';
import { ordersAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_BADGE = {
  pending: 'badge-warning', validated: 'badge-info', assigned: 'badge-info',
  in_transit: 'badge-info', delivered: 'badge-success', cancelled: 'badge-danger',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await ordersAPI.list(filter ? { status: filter } : {});
      setOrders(res.data.results || res.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, [filter]);

  const filtered = orders.filter(o =>
    !search || o.order_number?.toLowerCase().includes(search.toLowerCase()) ||
    o.departure_city?.toLowerCase().includes(search.toLowerCase()) ||
    o.destination_city?.toLowerCase().includes(search.toLowerCase()) ||
    o.client_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">All orders</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="filter-select" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 160 }} />
          <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="validated">Validated</option>
            <option value="assigned">Assigned</option>
            <option value="in_transit">In transit</option>
            <option value="delivered">Delivered</option>
          </select>
        </div>
      </div>

      <div className="table-header">
        {['Order', 'Route', 'Client', 'Transporter', 'Merchandise', 'Qty (kg)', 'Date', 'Status'].map(h => (
          <div key={h} style={{ fontSize: 11, color: '#888', fontWeight: 500 }}>{h}</div>
        ))}
      </div>

      {loading ? <div className="loading-text">Loading...</div> : filtered.map(o => (
        <div key={o.id} className="table-row">
          <div style={{ fontWeight: 500, color: '#378ADD', fontSize: 12 }}>{o.order_number}</div>
          <div style={{ fontSize: 12 }}>{o.departure_city} → {o.destination_city}</div>
          <div style={{ fontSize: 12 }}>{o.client_name}</div>
          <div style={{ fontSize: 12 }}>{o.transporter_name || '—'}</div>
          <div style={{ fontSize: 12 }}>{o.merchandise_type}</div>
          <div style={{ fontSize: 12 }}>{o.quantity_kg}</div>
          <div style={{ fontSize: 12 }}>{o.desired_date}</div>
          <span className={`badge ${STATUS_BADGE[o.status]}`} style={{ fontSize: 10 }}>{o.status.replace('_', ' ')}</span>
        </div>
      ))}
    </div>
  );
}
