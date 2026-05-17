import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ordersAPI } from '../../services/api';

export default function TransporterOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const res = await ordersAPI.list();
      setOrders(res.data.results || res.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const start = async (id) => {
    try { await ordersAPI.startDelivery(id); toast.success('Delivery started!'); fetch(); }
    catch { toast.error('Failed to start delivery.'); }
  };

  const deliver = async (id) => {
    try { await ordersAPI.markDelivered(id); toast.success('Order marked as delivered!'); fetch(); }
    catch { toast.error('Failed to update.'); }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Assigned orders</h1>
      {loading ? <div className="loading-text">Loading...</div> : (
        <div className="order-list">
          {orders.length === 0 && <div className="empty-text">No orders assigned yet.</div>}
          {orders.map(o => (
            <div key={o.id} className="order-card order-card-full">
              <div className="order-card-top">
                <div>
                  <div className="order-number">{o.order_number}</div>
                  <div className="order-route">{o.departure_city} → {o.destination_city}</div>
                  <div className="order-meta">{o.merchandise_type} · {o.quantity_kg} kg · Client: {o.client_name}</div>
                </div>
                <span className={`badge ${o.status === 'in_transit' ? 'badge-info' : o.status === 'delivered' ? 'badge-success' : 'badge-warning'}`}>
                  {o.status.replace('_', ' ')}
                </span>
              </div>
              <div className="order-meta" style={{ marginTop: 6 }}>
                Truck: {o.vehicle_plate || '—'} · Driver: {o.driver_name || '—'}
              </div>
              <div className="order-actions" style={{ marginTop: 10 }}>
                {o.status === 'assigned' && <button className="btn-primary btn-sm" onClick={() => start(o.id)}>▶ Start delivery</button>}
                {o.status === 'in_transit' && <button className="btn-success btn-sm" onClick={() => deliver(o.id)}>✅ Mark as delivered</button>}
                {o.status === 'delivered' && <span className="badge-success" style={{ fontSize: 12 }}>✓ Done</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
