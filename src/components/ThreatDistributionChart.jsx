import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const ThreatDistributionChart = ({ data }) => {
    const total = data.reduce((sum, d) => sum + d.value, 0);
    const safePercentage = total > 0
        ? Math.round(((data.find((d) => d.name === 'Safe')?.value || 0) / total) * 100)
        : 100;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="bg-white rounded-xl shadow-sm overflow-hidden"
        >
            <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-primary tracking-wide uppercase">
                    Threat Distribution
                </h3>
            </div>
            <div className="px-2 py-4 h-[260px] relative">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={90}
                            paddingAngle={3}
                            dataKey="value"
                            animationBegin={0}
                            animationDuration={1000}
                            strokeWidth={0}
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{
                                background: 'white',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '12px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                            }}
                            formatter={(value, name) => [`${value}`, name]}
                        />
                    </PieChart>
                </ResponsiveContainer>
                {/* Center label */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ paddingTop: '28px' }}>
                    <div className="text-center">
                        <p className="text-2xl font-bold text-primary">{safePercentage}%</p>
                        <p className="text-[10px] text-gray-400 uppercase tracking-wider">Safe</p>
                    </div>
                </div>
            </div>
            {/* Legend */}
            <div className="px-4 pb-3 flex flex-wrap gap-3 justify-center">
                {data.map((entry) => (
                    <div key={entry.name} className="flex items-center gap-1.5">
                        <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: entry.fill }}
                        />
                        <span className="text-[10px] text-gray-500">{entry.name}</span>
                    </div>
                ))}
            </div>
        </motion.div>
    );
};

export default ThreatDistributionChart;
