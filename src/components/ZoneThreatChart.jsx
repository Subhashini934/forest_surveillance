import { motion } from 'framer-motion';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const ZoneThreatChart = ({ data }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
            className="bg-white rounded-xl shadow-sm overflow-hidden"
        >
            <div className="px-4 py-3 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-primary tracking-wide uppercase">
                    Zone-wise Threats
                </h3>
            </div>
            <div className="px-2 py-4 h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                        <XAxis
                            dataKey="zone"
                            tick={{ fontSize: 10, fill: '#9ca3af' }}
                            tickLine={false}
                            axisLine={{ stroke: '#e5e7eb' }}
                        />
                        <YAxis
                            tick={{ fontSize: 10, fill: '#9ca3af' }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip
                            contentStyle={{
                                background: 'white',
                                border: '1px solid #e5e7eb',
                                borderRadius: '8px',
                                fontSize: '12px',
                                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
                            }}
                            cursor={{ fill: 'rgba(20, 83, 45, 0.05)' }}
                        />
                        <Bar
                            dataKey="threats"
                            fill="#14532d"
                            radius={[6, 6, 0, 0]}
                            animationDuration={1000}
                            animationBegin={0}
                            name="Threats"
                        />
                        <Bar
                            dataKey="confidence"
                            fill="#facc15"
                            radius={[6, 6, 0, 0]}
                            animationDuration={1000}
                            animationBegin={200}
                            name="Confidence"
                            hide
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </motion.div>
    );
};

export default ZoneThreatChart;
