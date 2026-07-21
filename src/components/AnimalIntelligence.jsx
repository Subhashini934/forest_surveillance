import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { PawPrint } from 'lucide-react';
import { getStatusColor } from '../utils/helpers';

const AnimatedNumber = ({ value }) => {
    const [displayed, setDisplayed] = useState(value);
    const prevRef = useRef(value);

    useEffect(() => {
        const start = prevRef.current;
        const end = value;
        prevRef.current = value;
        const duration = 600;
        const startTime = performance.now();

        const tick = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayed(Math.round(start + (end - start) * eased));
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }, [value]);

    return <span>{displayed}</span>;
};

const AnimalIntelligence = ({ data }) => {
    // Defensive check for data
    const safeData = data || {
        domestic: { count: 0, status: 'Monitor' },
        wild: { count: 0, status: 'Safe' },
        total: { count: 0, status: 'Monitor' },
    };

    const rows = [
        { type: 'Domestic', ...safeData.domestic, icon: '🐄' },
        { type: 'Wild', ...safeData.wild, icon: '🐅' },
        { type: 'Total', ...safeData.total, icon: '📊' },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="bg-white rounded-xl shadow-sm overflow-hidden"
        >
            <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                <PawPrint size={16} className="text-primary" />
                <h3 className="text-sm font-semibold text-primary tracking-wide uppercase">
                    Animal Intelligence
                </h3>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-gray-50">
                            <th className="text-left px-4 py-2.5 text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                                Type
                            </th>
                            <th className="text-center px-4 py-2.5 text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                                Count
                            </th>
                            <th className="text-right px-4 py-2.5 text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                                Status
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {rows.map((row) => (
                            <tr
                                key={row.type}
                                className="hover:bg-gray-50/70 transition-colors"
                            >
                                <td className="px-4 py-3 flex items-center gap-2">
                                    <span className="text-base">{row.icon}</span>
                                    <span className="font-medium text-gray-700">{row.type}</span>
                                </td>
                                <td className="px-4 py-3 text-center font-bold text-gray-800">
                                    <AnimatedNumber value={row.count} />
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <span
                                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(
                                            row.status.toLowerCase()
                                        )}`}
                                    >
                                        {row.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </motion.div>
    );
};

export default AnimalIntelligence;
