import { useState, useEffect, useCallback, useRef } from 'react';
import {
    ZONES,
    ALERT_TYPES,
    initialStats,
    initialAnimalData,
    generateConfidenceData,
    generateThreatDistribution,
    generateZoneThreatData,
} from '../data/mockData';
import { generateId, randomInRange, randomFloat, formatTimestamp } from '../utils/helpers';

const randomStatus = () => {
    const statuses = ['safe', 'unauthorized', 'fire', 'safe', 'safe', 'warning'];
    return statuses[Math.floor(Math.random() * statuses.length)];
};

export const useRealtimeData = (interval = 3000) => {
    const [stats, setStats] = useState(initialStats);
    const [zones, setZones] = useState(ZONES);
    const [animalData, setAnimalData] = useState(initialAnimalData);
    const [confidenceData, setConfidenceData] = useState(generateConfidenceData());
    const [threatDistribution, setThreatDistribution] = useState(generateThreatDistribution());
    const [zoneThreatData, setZoneThreatData] = useState(generateZoneThreatData());
    const [logs, setLogs] = useState([]);
    const [activeCamera, setActiveCamera] = useState({
        id: 'CAM-01',
        name: 'Krishnagiri Bargur',
        zone: 'Zone Alpha',
        hasDetection: false,
        detectionType: null,
        confidence: 0,
    });

    const logsRef = useRef(logs);
    logsRef.current = logs;

    const generateLog = useCallback(() => {
        const type = ALERT_TYPES[Math.floor(Math.random() * ALERT_TYPES.length)];
        const zone = ZONES[Math.floor(Math.random() * ZONES.length)];
        return {
            id: generateId(),
            timestamp: formatTimestamp(),
            type,
            zone: zone.name,
            confidence: randomFloat(70, 99),
            isNew: true,
        };
    }, []);

    useEffect(() => {
        // Initial logs
        const initial = Array.from({ length: 5 }, () => ({
            ...generateLog(),
            isNew: false,
        }));
        setLogs(initial);

        const timer = setInterval(() => {
            // Update stats
            const fireZones = randomInRange(0, 2);
            const warningZones = randomInRange(1, 3);
            const safeZones = 6 - fireZones - warningZones;
            setStats({
                totalZones: 6,
                fireZones,
                warningZones,
                safeZones: Math.max(0, safeZones),
            });

            // Update zones
            setZones((prev) =>
                prev.map((z) => ({
                    ...z,
                    status: randomStatus(),
                    confidence: randomFloat(70, 99),
                }))
            );

            // Update animal data
            const domestic = randomInRange(8, 20);
            const wild = randomInRange(1, 8);
            setAnimalData({
                domestic: { count: domestic, status: domestic > 15 ? 'Alert' : 'Monitor' },
                wild: { count: wild, status: wild > 4 ? 'Alert' : 'Monitor' },
                total: { count: domestic + wild, status: wild > 4 ? 'Alert' : 'Monitor' },
            });

            // Update charts
            setConfidenceData(generateConfidenceData());
            setThreatDistribution(generateThreatDistribution());
            setZoneThreatData(generateZoneThreatData());

            // Update camera
            const hasDetection = Math.random() > 0.4;
            const detectionTypes = ['unauthorized', 'fire', 'animal'];
            setActiveCamera((prev) => ({
                ...prev,
                hasDetection,
                detectionType: hasDetection ? detectionTypes[Math.floor(Math.random() * 3)] : null,
                confidence: hasDetection ? randomFloat(75, 98) : 0,
            }));

            // Append log
            const newLog = generateLog();
            setLogs((prev) => [newLog, ...prev].slice(0, 50));
        }, interval);

        return () => clearInterval(timer);
    }, [interval, generateLog]);

    return {
        stats,
        zones,
        animalData,
        confidenceData,
        threatDistribution,
        zoneThreatData,
        logs,
        activeCamera,
    };
};
