import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { vehiclesAPI } from '../../services/api';

const emptyVehicle = { brand: '', model: '', plate_number: '', vehicle_type: 'truck', capacity_kg: '', year: '' };
const emptyDriver = { first_name: '', last_name: '', license_number: '', phone: '' };

export default function TransporterFleet() {
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [showDriverForm, setShowDriverForm] = useState(false);
  const [vForm, setVForm] = useState(emptyVehicle);
  const [dForm, setDForm] = useState(emptyDriver);

  const fetchAll = () => {
    vehiclesAPI.list().then(r => setVehicles(r.data.results || r.data)).catch(() => {});
    vehiclesAPI.drivers().then(r => setDrivers(r.data.results || r.data)).catch(() => {});
  };

  useEffect(() => { fetchAll(); }, []);

  const saveVehicle = async (e) => {
    e.preventDefault();
    try { await vehiclesAPI.create(vForm); toast.success('Vehicle added!'); setShowVehicleForm(false); setVForm(emptyVehicle); fetchAll(); }
    catch { toast.error('Failed to add vehicle.'); }
  };

  const saveDriver = async (e) => {
    e.preventDefault();
    try { await vehiclesAPI.createDriver(dForm); toast.success('Driver added!'); setShowDriverForm(false); setDForm(emptyDriver); fetchAll(); }
    catch { toast.error('Failed to add driver.'); }
  };

  const deleteVehicle = async (id) => {
    if (!window.confirm('Delete vehicle?')) return;
    try { await vehiclesAPI.delete(id); fetchAll(); } catch { toast.error('Cannot delete vehicle on mission.'); }
  };

  const STATUS_COLORS = { available: '#1D9E75', on_mission: '#378ADD', maintenance: '#EF9F27', idle: '#888' };

  return (
    <div className="page-container">
      <div className="section-header">
        <h1 className="page-title">My Fleet</h1>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn-primary btn-sm" onClick={() => setShowVehicleForm(v => !v)}>+ Add vehicle</button>
          <button className="btn-secondary btn-sm" onClick={() => setShowDriverForm(v => !v)}>+ Add driver</button>
        </div>
      </div>

      {showVehicleForm && (
        <form onSubmit={saveVehicle} className="form-card" style={{ marginBottom: 16 }}>
          <h3 style={{ marginBottom: 12 }}>New vehicle</h3>
          <div className="form-row">
            <div className="form-group"><label>Brand</label><input required placeholder="Renault" value={vForm.brand} onChange={e => setVForm({ ...vForm, brand: e.target.value })} /></div>
            <div className="form-group"><label>Model</label><input required placeholder="T520" value={vForm.model} onChange={e => setVForm({ ...vForm, model: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Plate number</label><input required placeholder="MA-45-67" value={vForm.plate_number} onChange={e => setVForm({ ...vForm, plate_number: e.target.value })} /></div>
            <div className="form-group"><label>Type</label><select value={vForm.vehicle_type} onChange={e => setVForm({ ...vForm, vehicle_type: e.target.value })}><option value="truck">Truck</option><option value="van">Van</option><option value="semi">Semi</option><option value="pickup">Pickup</option></select></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Capacity (kg)</label><input type="number" required value={vForm.capacity_kg} onChange={e => setVForm({ ...vForm, capacity_kg: e.target.value })} /></div>
            <div className="form-group"><label>Year</label><input type="number" required placeholder="2022" value={vForm.year} onChange={e => setVForm({ ...vForm, year: e.target.value })} /></div>
          </div>
          <div className="form-actions"><button type="submit" className="btn-primary">Save vehicle</button><button type="button" className="btn-secondary" onClick={() => setShowVehicleForm(false)}>Cancel</button></div>
        </form>
      )}

      {showDriverForm && (
        <form onSubmit={saveDriver} className="form-card" style={{ marginBottom: 16 }}>
          <h3 style={{ marginBottom: 12 }}>New driver</h3>
          <div className="form-row">
            <div className="form-group"><label>First name</label><input required value={dForm.first_name} onChange={e => setDForm({ ...dForm, first_name: e.target.value })} /></div>
            <div className="form-group"><label>Last name</label><input required value={dForm.last_name} onChange={e => setDForm({ ...dForm, last_name: e.target.value })} /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>License number</label><input required value={dForm.license_number} onChange={e => setDForm({ ...dForm, license_number: e.target.value })} /></div>
            <div className="form-group"><label>Phone</label><input required value={dForm.phone} onChange={e => setDForm({ ...dForm, phone: e.target.value })} /></div>
          </div>
          <div className="form-actions"><button type="submit" className="btn-primary">Save driver</button><button type="button" className="btn-secondary" onClick={() => setShowDriverForm(false)}>Cancel</button></div>
        </form>
      )}

      <h2 className="section-title">Vehicles ({vehicles.length})</h2>
      <div className="order-list">
        {vehicles.map(v => (
          <div key={v.id} className="order-card">
            <div className="order-card-left">
              <div className="order-number">🚛 {v.brand} {v.model} · {v.plate_number}</div>
              <div className="order-meta">Capacity: {v.capacity_kg} kg · {v.vehicle_type} · {v.year}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <span className="badge" style={{ background: STATUS_COLORS[v.status] + '22', color: STATUS_COLORS[v.status] }}>{v.status}</span>
              <button className="btn-sm btn-danger" onClick={() => deleteVehicle(v.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <h2 className="section-title" style={{ marginTop: 24 }}>Drivers ({drivers.length})</h2>
      <div className="order-list">
        {drivers.map(d => (
          <div key={d.id} className="order-card">
            <div className="order-card-left">
              <div className="order-number">👤 {d.first_name} {d.last_name}</div>
              <div className="order-meta">License: {d.license_number} · {d.phone}</div>
            </div>
            <span className={`badge ${d.is_available ? 'badge-success' : 'badge-warning'}`}>{d.is_available ? 'Available' : 'On duty'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
