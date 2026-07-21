import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';

const StatsCard = ({ title, value, icon: Icon, color, delay = 0 }) => {
    const [displayed, setDisplayed] = useState(0);
    const prevValue = useRef(value);

    useEffect(() => {
        const start = prevValue.current;
        const end = value;
        prevValue.current = value;
        const duration = 800;
        const startTime = performance.now();

        const animate = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayed(Math.round(start + (end - start) * eased));
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [value]);

    const colorMap = {
        primary: { bg: 'bg-primary/10', text: 'text-primary', icon: 'bg-primary' },
        danger: { bg: 'bg-danger/10', text: 'text-danger', icon: 'bg-danger' },
        accent: { bg: 'bg-accent/10', text: 'text-amber-700', icon: 'bg-accent' },
        safe: { bg: 'bg-safe/10', text: 'text-safe', icon: 'bg-safe' },
    };

    const c = colorMap[color] || colorMap.primary;

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: delay * 0.1, duration: 0.5, ease: 'easeOut' }}
            whileHover={{ scale: 1.03, boxShadow: '0 10px 40px rgba(0,0,0,0.1)' }}
            className="bg-white rounded-xl p-5 shadow-sm hover:shadow-lg transition-all duration-300 cursor-default"
        >
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-xs font-medium text-gray-400 uppercase tracking-wider">{title}</p>
                    <p className={`text-3xl font-bold mt-1 ${c.text}`}>{displayed}</p>
                </div>
                <div className={`${c.icon} p-3 rounded-xl`}>
                    <Icon className="text-white" size={22} />
                </div>
            </div>
        </motion.div>
    );
};

export default StatsCard;
