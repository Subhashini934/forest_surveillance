import { useState, useRef, useEffect } from 'react';
import { Camera, Save, ArrowLeft, CheckCircle, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

const RegisterAuthorized = () => {
    const [username, setUsername] = useState('');
    const [isCapturing, setIsCapturing] = useState(false);
    const [status, setStatus] = useState(null); // success | error | loading
    const videoRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        navigator.mediaDevices.getUserMedia({ video: true })
            .then(stream => {
                if (videoRef.current) videoRef.current.srcObject = stream;
            })
            .catch(err => console.error("Webcam error:", err));

        return () => {
            if (videoRef.current && videoRef.current.srcObject) {
                videoRef.current.srcObject.getTracks().forEach(t => t.stop());
            }
        };
    }, []);

    const handleRegister = async () => {
        if (!username) return;
        setIsCapturing(true);
        setStatus('loading');

        // Capture Frame
        const canvas = canvasRef.current;
        canvas.width = 640;
        canvas.height = 480;
        canvas.getContext('2d').drawImage(videoRef.current, 0, 0);

        canvas.toBlob(async (blob) => {
            const formData = new FormData();
            formData.append('username', username);
            formData.append('file', blob, 'face.jpg');

            try {
                const res = await fetch('http://localhost:8000/register-authorized', {
                    method: 'POST',
                    body: formData
                });

                if (res.ok) {
                    setStatus('success');
                    setUsername('');
                } else {
                    setStatus('error');
                }
            } catch (e) {
                console.error(e);
                setStatus('error');
            } finally {
                setIsCapturing(false);
            }
        }, 'image/jpeg');
    };

    return (
        <div className="min-h-screen bg-bg">
            <Navbar />
            <div className="max-w-2xl mx-auto px-4 py-8">
                <div className="bg-white rounded-xl shadow-lg p-6">
                    <div className="flex items-center gap-4 mb-6">
                        <Link to="/" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <ArrowLeft size={20} className="text-gray-600" />
                        </Link>
                        <div>
                            <h2 className="text-2xl font-bold text-primary">Register Authorized Personnel</h2>
                            <p className="text-gray-500">Add new authorized face to the secure database</p>
                        </div>
                    </div>

                    <div className="relative aspect-video bg-black rounded-xl overflow-hidden mb-6 shadow-inner">
                        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                        <canvas ref={canvasRef} className="hidden" />
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name / ID</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                                placeholder="Enter personnel name..."
                            />
                        </div>

                        <button
                            onClick={handleRegister}
                            disabled={!username || isCapturing}
                            className={`w-full py-3.5 rounded-lg flex items-center justify-center gap-2 font-bold transition-all ${status === 'success' ? 'bg-safe text-white' :
                                status === 'error' ? 'bg-danger text-white' :
                                    'bg-primary text-white hover:bg-primary-light shadow-lg hover:shadow-xl'
                                } disabled:opacity-50 disabled:cursor-not-allowed`}
                        >
                            {status === 'loading' ? (
                                <span className="animate-pulse">Processing...</span>
                            ) : status === 'success' ? (
                                <>
                                    <CheckCircle size={20} />
                                    Registration Successful
                                </>
                            ) : status === 'error' ? (
                                <>
                                    <AlertTriangle size={20} />
                                    Registration Failed
                                </>
                            ) : (
                                <>
                                    <Camera size={20} />
                                    Capture & Register Face
                                </>
                            )}
                        </button>

                        {status === 'success' && (
                            <p className="text-center text-sm text-safe font-medium mt-2">
                                Face encoding stored securely. You can now detect this person.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RegisterAuthorized;
