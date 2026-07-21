import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollText, AlertCircle, Flame, PawPrint, ShieldAlert } from 'lucide-react';

const getLogIcon = (type) => {
    if (type.includes('Fire')) return <Flame size={13} className="text-danger" />;
    if (type.includes('Human') || type.includes('Perimeter'))
        return <ShieldAlert size={13} className="text-amber-600" />;
    if (type.includes('Animal')) return <PawPrint size={13} className="text-safe" />;
    return <AlertCircle size={13} className="text-gray-400" />;
};

const getLogColor = (type) => {
    if (type.includes('Fire')) return 'text-danger';
    if (type.includes('Human') || type.includes('Perimeter')) return 'text-amber-600';
    if (type.includes('Animal')) return 'text-safe';
    return 'text-gray-600';
};

const LiveDetectionLogs = ({ logs }) => {
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = 0;
        }
    }, [logs]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="bg-white rounded-xl shadow-sm overflow-hidden"
        >
            <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-2">
                <ScrollText size={16} className="text-primary" />
                <h3 className="text-sm font-semibold text-primary tracking-wide uppercase">
                    Live Detection Logs
                </h3>
                <span className="ml-auto bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded-full">
                    {logs.length} entries
                </span>
            </div>

            <div
                ref={scrollRef}
                className="max-h-[300px] overflow-y-auto custom-scrollbar divide-y divide-gray-50"
            >
                <AnimatePresence initial={false}>
                    {logs.map((log) => (
                        <motion.div
                            key={log.id}
                            initial={{ opacity: 0, y: -10, height: 0 }}
                            animate={{ opacity: 1, y: 0, height: 'auto' }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className={`px-4 py-2.5 flex items-center gap-3 hover:bg-gray-50 transition-colors ${log.isNew ? 'log-highlight' : ''
                                }`}
                        >
                            <div className="flex items-center gap-1.5 shrink-0">
                                {getLogIcon(log.type)}
                            </div>
                            <span className="text-[10px] font-mono text-gray-400 shrink-0 w-[80px]">
                                {log.timestamp}
                            </span>
                            <span className={`text-xs font-semibold flex-1 ${getLogColor(log.type)}`}>
                                {log.type}
                            </span>
                            <span className="text-[10px] text-gray-400 shrink-0">{log.zone}</span>
                            <span className="text-[10px] font-mono font-bold text-gray-600 shrink-0 w-[45px] text-right">
                                {log.confidence}%
                            </span>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default LiveDetectionLogs;
