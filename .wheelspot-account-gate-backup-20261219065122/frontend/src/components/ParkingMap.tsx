'use client';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Spot } from '@/lib/api';
const icon = L.divIcon({ className: 'spot-pin', html: '<span>●</span>', iconSize: [28, 28], iconAnchor: [14, 14] });
export default function ParkingMap({ spots }: { spots: Spot[] }) {
  return <div className="map-wrap"><MapContainer center={[21.1458, 79.0822]} zoom={13} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}><TileLayer attribution='&copy; OpenStreetMap contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />{spots.map(spot => <Marker key={spot._id} position={[spot.coordinates[1], spot.coordinates[0]]} icon={icon}><Popup><b>{spot.name}</b><br/>{spot.address}<br/><small>{spot.verificationStatus}</small><br/><a href={`/parking/${spot._id}`}>Open details</a></Popup></Marker>)}</MapContainer></div>;
}
