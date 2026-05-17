import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { ordersAPI, vehiclesAPI } from '../../services/api';

export default function AdminValidation() {
  const [orders, setOrders] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [manualAssign, setManualAssign] = useState({});

  const fetch = async () => {
    setLoading(true);
    try {
      const [oRes, vRes] = await Promise.all([
        ordersAPI.list({ status: 'pending' }),
        vehiclesAPI.list(),
      ]);
      setOrders(oRes.data.results || oRes.data);
      setVehicles((vRes.data.results || vRes.data).filter(v => v.status === 'available'));
    } finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const validate = async (id) => {
    try { await ordersAPI.validate(id); toast.success('Order validated!'); fetch(); }
    catch { toast.error('Failed to validate.'); }
  };

  const autoAssign = async (orderId) => {
    try { await ordersAPI.autoAssign(orderId); toast.success('Auto-assigned!'); fetch(); }
    catch (e) { toast.error(e.response?.data?.error || 'No available vehicle found.'); }
  };

  const manualAssignOrder = async (orderId) => {
    const vehicleId = manualAssign[orderId];
    if (!vehicleId) { toast.error('Select a vehicle first.'); return; }
    const vehicle = vehicles.find(v => v.id === parseInt(vehicleId));
    try {
      await ordersAPI.assign(orderId, { transporter_id: vehicle.transporter, vehicle_id: vehicle.id });
      toast.success('Order assigned!'); fetch();
    } catch { toast.error('Failed to assign.'); }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">Validation & assignment</h1>
      {loading ? <div className="loading-text">Loading...</div> : (
        <>
          {orders.length === 0 && <div className="empty-text">No pending orders to validate. 🎉</div>}
          {orders.map(o => (
            <div key={o.id} className="order-card order-card-full" style={{ marginBottom: 16 }}>
              <div className="order-card-top">
                <div>
                  <div className="order-number">{o.order_number}</div>
                  <div className="order-route">{o.departure_city} → {o.destination_city}</div>
                  <div className="order-meta">Client: {o.client_name} · {o.merchandise_type} · {o.quantity_kg} kg · {o.desired_date} · Priority: {o.priority}</div>
                </div>
                <span className="badge badge-warning">Pending</span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, margin: '10px 0', fontSize: 12 }}>
                <div><span style={{ color: '#888' }}>Pickup: </span>{o.departure_address}</div>
                <div><span style={{ color: '#888' }}>Drop-off: </span>{o.destination_address}</div>
              </div>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
                <button className="btn-primary btn-sm" onClick={() => validate(o.id)}>✅ Validate</button>
                <button className="btn-secondary btn-sm" onClick={() => autoAssign(o.id)}>⚡ Auto-assign</button>
              </div>

              <div style={{ marginTop: 10, display: 'flex', gap: 8, alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#888' }}>Manual assign:</span>
                <select className="filter-select" style={{ flex: 1 }} value={manualAssign[o.id] || ''} onChange={e => setManualAssign(prev => ({ ...prev, [o.id]: e.target.value }))}>
                  <option value="">-- Select vehicle --</option>
                  {vehicles.filter(v => v.capacity_kg >= o.quantity_kg).map(v => (
                    <option key={v.id} value={v.id}>{v.brand} {v.model} · {v.plate_number} · {v.capacity_kg} kg</option>
                  ))}
                </select>
                <button className="btn-secondary btn-sm" onClick={() => manualAssignOrder(o.id)}>Assign</button>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  );
}
