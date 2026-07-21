import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { getStatusColor } from '../utils/helpers';

const ZoneStatus = ({ zones }) => {
    return (
        <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="bg-white rounded-xl shadow-sm overflow-hidden h-full"
        >
            <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-primary tracking-wide uppercase">Zone Status</h3>
            </div>

            <div className="divide-y divide-gray-50 max-h-[340px] overflow-y-auto custom-scrollbar">
                {zones.map((zone, index) => (
                    <motion.div
                        key={zone.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05, duration: 0.3 }}
                        className="px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                    >
                        <div className="flex items-center gap-2.5">
                            <MapPin size={14} className="text-gray-400" />
                            <div>
                                <p className="text-sm font-medium text-gray-800">{zone.name}</p>
                                <p className="text-[10px] text-gray-400">
                                    {zone.lat.toFixed(3)}, {zone.lng.toFixed(3)}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-mono text-gray-400">{zone.confidence}%</span>
                            <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(
                                    zone.status
                                )}`}
                            >
                                {zone.status}
                            </span>
                        </div>
                    </motion.div>
                ))}
            </div>
        </motion.div>
    );
};

export default ZoneStatus;
