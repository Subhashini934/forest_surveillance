import { useState, useEffect, useRef } from 'react';
import Navbar from '../components/Navbar';
import StatsRow from '../components/StatsRow';
import InteractiveMap from '../components/InteractiveMap';
import LiveCameraFeed from '../components/LiveCameraFeed';
import ZoneStatus from '../components/ZoneStatus';
import AnimalIntelligence from '../components/AnimalIntelligence';
import DetectionConfidenceChart from '../components/DetectionConfidenceChart';
import ThreatDistributionChart from '../components/ThreatDistributionChart';
import ZoneThreatChart from '../components/ZoneThreatChart';
import LiveDetectionLogs from '../components/LiveDetectionLogs';
import { useWebSocket } from '../hooks/useWebSocket';
import { initialStats, ZONES } from '../data/mockData';

const Dashboard = () => {
    const { data, alerts, videoRef } = useWebSocket();
    const [stats, setStats] = useState(initialStats);
    const [zones, setZones] = useState(ZONES);
    const [animalData, setAnimalData] = useState({
        domestic: { count: 0, status: 'Monitor' },
        wild: { count: 0, status: 'Safe' },
        total: { count: 0, status: 'Monitor' },
    });
    const [confidenceData, setConfidenceData] = useState([]);
    const [threatData, setThreatData] = useState([]);
    const [zoneData, setZoneData] = useState([]);
    const [logs, setLogs] = useState([]);
    const [activeCamera, setActiveCamera] = useState({
        id: 'CAM-01',
        hasDetection: false,
        detectionType: null,
        confidence: 0,
        label: ''
    });

    // Refs for previous animal counts to detect new entries
    const prevDomesticRef = useRef(0);
    const prevWildRef = useRef(0);
    const activeZoneRef = useRef('Anthiyur'); // Default active zone

    const handleZoneClick = (zone) => {
        activeZoneRef.current = zone.name; // Update Active Zone Ref

        // 1. Switch Camera
        setActiveCamera({
            id: `CAM-0${zone.id}`, // specific ID formatting
            hasDetection: false,
            detectionType: 'monitoring',
            confidence: 0,
            label: 'System Active',
            zone: zone.name
        });

        // 2. Add Log
        const newLog = {
            id: Math.random().toString(36).substr(2, 9),
            timestamp: new Date().toLocaleTimeString(),
            type: 'Camera Switch',
            zone: zone.name,
            confidence: 100,
            isNew: true
        };
        setLogs(prev => [newLog, ...prev].slice(0, 50));

        // 3. Update Animal Data (Simulate scanning)
        setAnimalData(prev => ({
            ...prev,
            total: { ...prev.total, status: 'Scanning...' }
        }));

        // Reset status after a delay
        setTimeout(() => {
            setAnimalData(prev => ({
                ...prev,
                total: { ...prev.total, status: 'Monitor' }
            }));
        }, 3000);
    };

    // Process WebSocket Data
    useEffect(() => {
        if (!data) return;

        try {
            // 1. Analyze Current Frame Detections
            const detections = data.detections || [];

            // Current counts (Local variables to avoid stale state)
            const fireCount = detections.filter(d => d.type === 'fire').length;
            const animals = detections.filter(d => d.type?.includes('Animal'));
            const unauthCount = detections.filter(d => d.auth_status === 'Unauthorized').length;
            const warningCount = data.alerts?.length || 0;

            // 2. Identify Active Events
            const fire = detections.find(d => d.type === 'fire');
            const unauth = detections.find(d => d.label === 'person');
            const animal = detections.find(d => d.type?.includes('Animal'));

            let type = 'monitoring';
            let label = 'System Active';
            let conf = 0;
            const activeZoneName = activeZoneRef.current; // Use Ref for stable value inside effect

            if (fire) { type = 'fire'; label = 'FIRE DETECTED'; conf = 99; }
            else if (data.auth_status === 'Unauthorized') { type = 'human'; label = 'HUMAN'; conf = unauth?.confidence || 85; }
            else if (data.auth_status?.includes('Authorized')) { type = 'authorized'; label = data.auth_status; conf = unauth?.confidence || 90; }
            else if (animal) { type = 'animal'; label = animal.label; conf = animal.confidence; }

            const activeCamState = {
                id: 'CAM-01',
                hasDetection: type !== 'monitoring',
                detectionType: type,
                label: label,
                confidence: conf,
                zone: activeZoneName
            };
            setActiveCamera(activeCamState);

            // 3. Update Zones State (Use functional update to avoid stale state)
            setZones(prevZones => {
                return prevZones.map(z => {
                    if (z.name === activeZoneName) {
                        let status = 'safe';
                        if (type === 'fire') status = 'fire';
                        else if (type === 'human') status = 'human';
                        else if (type === 'animal') status = 'warning';

                        return { ...z, status: status, confidence: conf || z.confidence };
                    }
                    return z;
                });
            });

            // 4. Update Stats (Use local variables)
            // warningCount is already calculated at the top

            setStats({
                fireZones: fireCount,
                warningZones: Math.max(warningCount, type === 'animal' || type === 'human' ? 1 : 0),
                totalZones: 4,
                safeZones: Math.max(0, 4 - fireCount - warningCount)
            });

            // 5. Update Logs
            if (data.alerts && data.alerts.length > 0) {
                const newLogs = data.alerts.map(alert => ({
                    id: Math.random().toString(36).substr(2, 9),
                    timestamp: new Date().toLocaleTimeString(),
                    type: alert,
                    zone: activeZoneName,
                    confidence: conf || 90,
                    isNew: true
                }));
                // Limit logs to prevent overflow
                setLogs(prev => [...newLogs, ...prev].slice(0, 50));
            }

            // 6. Update Charts (Safe Append)
            setConfidenceData(prev => {
                const point = {
                    time: new Date().toLocaleTimeString(),
                    fire: fireCount > 0 ? 100 : 0,
                    unauthorized: data.auth_status === 'Unauthorized' ? 90 : 20,
                    animal: animals.length > 0 ? 80 : 10
                };
                return [...prev, point].slice(-10); // Keep last 10
            });

            // 7. Update Animal Data
            const currentDomestic = animals.filter(d => d.type === 'Domestic Animal').length;
            const currentWild = animals.filter(d => d.type === 'Wild Animal').length;

            // Capture previous values synchronously to avoid race condition
            const prevDomestic = prevDomesticRef.current;
            const prevWild = prevWildRef.current;

            setAnimalData(prev => {
                const isDomesticRise = currentDomestic > 0 && prevDomestic === 0;
                const isWildRise = currentWild > 0 && prevWild === 0;

                const newDomesticCount = prev.domestic.count + (isDomesticRise ? 1 : 0);
                const newWildCount = prev.wild.count + (isWildRise ? 1 : 0);

                return {
                    domestic: {
                        count: newDomesticCount,
                        status: currentDomestic > 0 ? 'Detected' : 'Monitor'
                    },
                    wild: {
                        count: newWildCount,
                        status: currentWild > 0 ? 'ALERT' : 'Safe'
                    },
                    total: {
                        count: newDomesticCount + newWildCount,
                        status: animals.length > 0 ? 'Active' : 'Monitor'
                    }
                };
            });

            prevDomesticRef.current = currentDomestic;
            prevWildRef.current = currentWild;

            // 8. Update Threat Charts (Score-based Weighting)
            // Fire = 100 pts, Unauth = 80, Animal = 40, Safe = 10
            const fireScore = fireCount * 100;
            const unauthScore = (data.auth_status === 'Unauthorized' ? 1 : 0) * 80;
            const animalScore = (animals.length > 0 ? 1 : 0) * 40;

            // Calculate Safe Score: Each safe zone contributes 10 pts
            const affectedZones = (fireCount > 0 ? 1 : 0) + (data.auth_status === 'Unauthorized' ? 1 : 0) + (animals.length > 0 ? 1 : 0);
            const safeZoneCount = Math.max(0, 6 - affectedZones);
            const safeScore = safeZoneCount * 10;

            const threatData = [
                { name: 'Fire', value: fireScore, fill: '#ef4444' },
                { name: 'Human', value: unauthScore, fill: '#f59e0b' },
                { name: 'Animal', value: animalScore, fill: '#16a34a' },
                { name: 'Safe', value: safeScore, fill: '#10b981' },
            ];
            setThreatData(threatData.filter(d => d.value > 0)); // Filter out zero values
            const zoneData = zones.map(z => ({ // Use current zones state, not updatedZones from above
                zone: z.name.replace('Zone ', ''),
                threats: z.status === 'safe' ? 10 : (z.status === 'fire' ? 95 : 60),
                confidence: z.name === activeZoneName ? conf : z.confidence
            }));
            setZoneData(zoneData);

        } catch (error) {
            console.error("Dashboard Error:", error);
        }

    }, [data]);

    return (
        <div className="min-h-screen bg-bg">
            <Navbar />
            <main className="px-4 py-4 space-y-4 max-w-[1600px] mx-auto">
                <StatsRow stats={stats} />
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <InteractiveMap zones={zones} onZoneClick={handleZoneClick} />
                    <LiveCameraFeed camera={activeCamera} videoRef={videoRef} />
                    <ZoneStatus zones={zones} />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    <AnimalIntelligence data={animalData} />
                    <LiveDetectionLogs logs={logs} />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <DetectionConfidenceChart data={confidenceData} />
                    <ThreatDistributionChart data={threatData} />
                    <ZoneThreatChart data={zoneData} />
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
