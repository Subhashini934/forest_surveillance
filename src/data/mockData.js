export const ZONES = [
    { id: 1, name: 'Anthiyur', lat: 11.5818, lng: 77.5915, status: 'safe', confidence: 98.2 },
    { id: 2, name: 'Krishnagiri (Bargur)', lat: 12.5463, lng: 78.2163, status: 'safe', confidence: 87.5 },
    { id: 3, name: 'Sathyamangalam', lat: 11.5034, lng: 77.2405, status: 'safe', confidence: 94.1 },
    { id: 4, name: 'Yanaimalai', lat: 9.9575, lng: 78.1408, status: 'safe', confidence: 99.0 },
];

export const ALERT_TYPES = ['Fire Detected', 'Human Detected', 'Wild Animal Spotted', 'Perimeter Breach', 'Anomaly Detected'];

export const CAMERA_FEEDS = [
    { id: 'CAM-01', name: 'Anthiyur Cam', zone: 'Anthiyur' },
    { id: 'CAM-02', name: 'Krishnagiri Cam', zone: 'Krishnagiri (Bargur)' },
    { id: 'CAM-03', name: 'Sathyamangalam Cam', zone: 'Sathyamangalam' },
    { id: 'CAM-04', name: 'Yanaimalai Cam', zone: 'Yanaimalai' },
];

export const initialStats = {
    totalZones: 4,
    fireZones: 0,
    warningZones: 0,
    safeZones: 4,
};

export const initialAnimalData = {
    domestic: { count: 0, status: 'Monitor' },
    wild: { count: 0, status: 'Safe' },
    total: { count: 0, status: 'Monitor' },
};

export const generateConfidenceData = () => {
    const now = new Date();
    return Array.from({ length: 8 }, (_, i) => {
        const time = new Date(now.getTime() - (7 - i) * 3 * 60 * 1000);
        return {
            time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
            fire: Math.floor(Math.random() * 30 + 60),
            unauthorized: Math.floor(Math.random() * 25 + 50),
            animal: Math.floor(Math.random() * 20 + 70),
        };
    });
};

export const generateThreatDistribution = () => [
    { name: 'Fire', value: Math.floor(Math.random() * 15 + 10), fill: '#dc2626' },
    { name: 'Human', value: Math.floor(Math.random() * 20 + 15), fill: '#facc15' },
    { name: 'Animal', value: Math.floor(Math.random() * 10 + 5), fill: '#16a34a' },
    { name: 'Safe', value: Math.floor(Math.random() * 30 + 40), fill: '#14532d' },
];

export const generateZoneThreatData = () =>
    ZONES.map((z) => ({
        zone: z.name.replace('Zone ', ''),
        threats: Math.floor(Math.random() * 10),
        confidence: Math.floor(Math.random() * 20 + 75),
    }));
