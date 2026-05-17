import React, { useEffect, useState } from 'react';
import { trackingAPI } from '../../services/api';
import MapView from '../../components/map/MapView';

export default function TransporterMap() {
  const [positions, setPositions] = useState([]);

  useEffect(() => {
    const load = () => {
      trackingAPI.livePositions().then(res => {
        setPositions(res.data.map(p => ({
          lat: p.latitude, lng: p.longitude,
          plate: p.plate, speed: p.speed || 0,
        })));
      }).catch(() => {});
    };
    load();
    const interval = setInterval(load, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="page-container">
      <h1 className="page-title">Vehicle positions 🗺️</h1>
      <div className="card" style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 13 }}>
          <strong>{positions.length}</strong> vehicle{positions.length !== 1 ? 's' : ''} currently active · Updates every 10s
        </div>
      </div>
      <MapView height="480px" center={[33.9716, -6.8498]} zoom={7} livePositions={positions} />
      <div className="order-list" style={{ marginTop: 12 }}>
        {positions.map((p, i) => (
          <div key={i} className="order-card">
            <div className="order-number">🚚 {p.plate}</div>
            <div className="order-meta">{p.lat.toFixed(4)}, {p.lng.toFixed(4)} · {p.speed} km/h</div>
          </div>
        ))}
      </div>
    </div>
  );
}
