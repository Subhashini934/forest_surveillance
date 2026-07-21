import { motion } from 'framer-motion';
import { Shield, Download, Radio, Edit3 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatDate } from '../utils/helpers';

const Navbar = () => {
    return (
        <motion.nav
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="bg-white shadow-md px-6 py-4 flex items-center justify-between rounded-xl mx-4 mt-4"
        >
            <div className="flex items-center gap-3">
                <div className="bg-primary p-2.5 rounded-lg">
                    <Shield className="text-white" size={24} />
                </div>
                <Link to="/">
                    <motion.h1 className="text-xl md:text-2xl font-bold text-primary tracking-wide cursor-pointer">
                        Smart Surveillance Dashboard
                    </motion.h1>
                    <p className="text-xs text-gray-400 tracking-wide">{formatDate()}</p>
                </Link>
            </div>

            <div className="flex items-center gap-3">


                <motion.a
                    href="http://localhost:8000/download-report"
                    target="_blank"
                    whileHover={{ scale: 1.05, boxShadow: '0 0 20px rgba(250, 204, 21, 0.4)' }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 bg-accent text-primary font-semibold px-4 py-2.5 rounded-lg transition-all duration-300 hover:bg-accent-dark cursor-pointer text-sm"
                >
                    <Download size={16} />
                    <span className="hidden sm:inline">Download Report</span>
                </motion.a>

                <div className="flex items-center gap-2 bg-safe/15 border border-safe/30 px-4 py-2.5 rounded-lg animate-pulse-glow">
                    <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-safe opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-safe"></span>
                    </span>
                    <span className="text-safe font-bold text-xs tracking-widest uppercase">
                        Live
                    </span>
                </div>
            </div>
        </motion.nav>
    );
};

export default Navbar;
