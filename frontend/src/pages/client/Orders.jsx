import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ordersAPI } from '../../services/api';

const STATUS_BADGE = {
  pending: { label: 'Pending', cls: 'badge-warning' },
  validated: { label: 'Validated', cls: 'badge-info' },
  assigned: { label: 'Assigned', cls: 'badge-info' },
  in_transit: { label: 'In transit', cls: 'badge-info' },
  delivered: { label: 'Delivered', cls: 'badge-success' },
  cancelled: { label: 'Cancelled', cls: 'badge-danger' },
};

export default function ClientOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await ordersAPI.list(filter ? { status: filter } : {});
      setOrders(res.data.results || res.data);
    } catch {
      toast.error('Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [filter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this order?')) return;
    try {
      await ordersAPI.delete(id);
      toast.success('Order deleted.');
      fetchOrders();
    } catch {
      toast.error('Cannot delete a confirmed order.');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">My orders</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={filter} onChange={e => setFilter(e.target.value)} className="filter-select">
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="in_transit">In transit</option>
            <option value="delivered">Delivered</option>
          </select>
          <Link to="/client/orders/new" className="btn-primary">+ New order</Link>
        </div>
      </div>

      {loading ? (
        <div className="loading-text">Loading orders...</div>
      ) : (
        <div className="order-list">
          {orders.length === 0 && <div className="empty-text">No orders found.</div>}
          {orders.map((order) => {
            const badge = STATUS_BADGE[order.status] || {};
            return (
              <div key={order.id} className="order-card">
                <div className="order-card-left">
                  <div className="order-number">{order.order_number}</div>
                  <div className="order-route">{order.departure_city} → {order.destination_city}</div>
                  <div className="order-meta">{order.merchandise_type} · {order.quantity_kg} kg · {order.desired_date}</div>
                </div>
                <div className="order-card-right">
                  <span className={`badge ${badge.cls}`}>{badge.label}</span>
                  <div className="order-actions">
                    {order.status === 'pending' && (
                      <>
                        <Link to={`/client/orders/new?edit=${order.id}`} className="btn-sm">Edit</Link>
                        <button onClick={() => handleDelete(order.id)} className="btn-sm btn-danger">Delete</button>
                      </>
                    )}
                    {(order.status === 'in_transit' || order.status === 'assigned') && (
                      <Link to="/client/map" className="btn-sm">Track</Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
