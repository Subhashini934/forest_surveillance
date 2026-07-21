import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const createIcon = (status) => {
    const colors = {
        safe: '#16a34a',
        unauthorized: '#facc15',
        fire: '#dc2626',
        warning: '#facc15',
        human: '#facc15',
    };
    const color = colors[status] || '#6b7280';

    return L.divIcon({
        className: 'custom-marker',
        html: `<div style="
      width: 16px; height: 16px;
      background: ${color};
      border: 3px solid white;
      border-radius: 50%;
      box-shadow: 0 0 10px ${color}80;
    "></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
    });
};

const InteractiveMap = ({ zones, onZoneClick }) => {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!isClient) return null;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="bg-white rounded-xl shadow-sm overflow-hidden h-full"
        >
            <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-primary tracking-wide uppercase">Zone Map</h3>
            </div>
            <div className="h-[300px] lg:h-[340px]">
                <MapContainer
                    center={[12.01, 78.16]}
                    zoom={12}
                    scrollWheelZoom={true}
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {zones.map((zone) => (
                        <Marker
                            key={zone.id}
                            position={[zone.lat, zone.lng]}
                            icon={createIcon(zone.status)}
                            eventHandlers={{ click: () => onZoneClick && onZoneClick(zone) }}
                        >
                            <Tooltip direction="top" offset={[0, -10]} permanent={false}>
                                <div className="text-xs font-medium">
                                    <p className="font-bold">{zone.name}</p>
                                    <p className="capitalize">{zone.status} — {zone.confidence}%</p>
                                </div>
                            </Tooltip>
                            <Popup>
                                <div className="text-sm">
                                    <p className="font-bold text-primary">{zone.name}</p>
                                    <p className="capitalize mt-1">Status: <strong>{zone.status}</strong></p>
                                    <p>Confidence: {zone.confidence}%</p>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
        </motion.div>
    );
};

export default InteractiveMap;
