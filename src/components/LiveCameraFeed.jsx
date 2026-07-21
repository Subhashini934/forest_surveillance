import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, AlertTriangle, Flame, PawPrint, UserX, UserCheck } from 'lucide-react';

const LiveCameraFeed = ({ camera, videoRef }) => {
    const hasAlert = camera?.hasDetection;
    const isUnauthorized = camera?.detectionType === 'unauthorized';
    const isFire = camera?.detectionType === 'fire';
    const isAuthorized = camera?.detectionType === 'authorized';

    let borderClass = 'border-gray-200';
    if (isFire) borderClass = 'border-danger animate-pulse';
    else if (isUnauthorized) borderClass = 'border-accent animate-pulse';
    else if (isAuthorized) borderClass = 'border-safe';

    return (
        <div className={`relative flex flex-col h-full bg-white rounded-xl overflow-hidden shadow-sm border ${borderClass}`}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-white z-10">
                <div className="flex items-center gap-2">
                    <Camera className="text-primary" size={18} />
                    <h3 className="font-bold text-sm text-primary uppercase tracking-wide">Live Feed • CAM-01</h3>
                </div>
                <div className="flex items-center gap-2">
                    <span className="flex h-2 w-2 relative">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                    </span>
                    <span className="text-xs font-bold text-red-600 uppercase">LIVE</span>
                </div>
            </div>

            {/* Video Container */}
            <div className="relative flex-1 bg-black overflow-hidden flex items-center justify-center">
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover z-0"
                />

                {/* Overlay Grid */}
                <div className="absolute inset-0 z-10 opacity-20 pointer-events-none"
                    style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
                </div>

                {/* Detection Box Overlay - Only if detection present */}
                {hasAlert && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className={`absolute z-20 border-2 rounded-lg pointer-events-none flex flex-col items-center justify-center
              ${isFire ? 'border-danger bg-danger/10' : isUnauthorized ? 'border-accent bg-accent/10' : 'border-safe bg-safe/10'}`}
                        style={{ width: '60%', height: '60%' }} // Simplified center box
                    >
                        <div className={`px-3 py-1 text-xs font-bold text-white rounded-b-lg uppercase shadow-sm
              ${isFire ? 'bg-danger' : isUnauthorized ? 'bg-accent text-black' : 'bg-safe'}`}>
                            {camera.label} ({camera.confidence}%)
                        </div>
                    </motion.div>
                )}
            </div>

            {/* Footer Status */}
            <div className="bg-gray-50 px-4 py-2 text-xs flex justify-between items-center border-t border-gray-100 uppercase font-mono text-gray-500">
                <span>{camera.zone || 'Zone Alpha'}</span>
                <span className={isFire ? 'text-danger font-bold' : isUnauthorized ? 'text-accent font-bold' : ''}>
                    {camera.detectionType || 'Monitoring...'}
                </span>
            </div>
        </div>
    );
};

export default LiveCameraFeed;
