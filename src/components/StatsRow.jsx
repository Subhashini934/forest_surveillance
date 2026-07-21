import StatsCard from './StatsCard';
import { MapPin, Flame, AlertTriangle, ShieldCheck } from 'lucide-react';

const StatsRow = ({ stats }) => {
    const cards = [
        { title: 'Total Zones', value: stats.totalZones, icon: MapPin, color: 'primary' },
        { title: 'Fire Zones', value: stats.fireZones, icon: Flame, color: 'danger' },
        { title: 'Warning Zones', value: stats.warningZones, icon: AlertTriangle, color: 'accent' },
        { title: 'Safe Zones', value: stats.safeZones, icon: ShieldCheck, color: 'safe' },
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {cards.map((card, i) => (
                <StatsCard key={card.title} {...card} delay={i} />
            ))}
        </div>
    );
};

export default StatsRow;
