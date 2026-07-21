import { useEffect, useRef, useState } from 'react';

const getWebSocketUrl = () => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.hostname;
    return `${protocol}//${host}:8000/ws`;
};

export const useWebSocket = (url = 'ws://' + window.location.host + '/ws') => {
    const [isConnected, setIsConnected] = useState(false);
    const [data, setData] = useState(null);
    const [alerts, setAlerts] = useState([]);
    const videoRef = useRef(null);
    const socketRef = useRef(null);

    // Start Camera
    useEffect(() => {
        const startCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
            } catch (err) {
                console.error("Error accessing webcam:", err);
            }
        };
        startCamera();

        return () => {
            // Cleanup camera
            if (videoRef.current && videoRef.current.srcObject) {
                videoRef.current.srcObject.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    // Connect WebSocket
    useEffect(() => {
        let timeoutId;
        let socket;

        const connect = () => {
            socket = new WebSocket(url);
            socketRef.current = socket;

            socket.onopen = () => {
                console.log('WebSocket connected');
                setIsConnected(true);
                // Send PING immediately to test connection
                socket.send("PING");
            };

            socket.onmessage = (event) => {
                try {
                    const response = JSON.parse(event.data);
                    if (response.status === 'pong') {
                        console.log("Pong received");
                        return;
                    }
                    setData(response);
                    if (response.alerts && response.alerts.length > 0) {
                        setAlerts((prev) => [...response.alerts, ...prev].slice(0, 50));
                    }
                } catch (e) {
                    console.error("Error parsing WS message:", e);
                }
            };
            // ... rest of connect ...

            socket.onclose = () => {
                console.log('WebSocket disconnected. Retrying in 3s...');
                setIsConnected(false);
                timeoutId = setTimeout(connect, 3000);
            };

            socket.onerror = (err) => {
                console.error('WebSocket error:', err);
                socket.close();
            };
        };

        connect();

        return () => {
            if (socket) {
                socket.onclose = null; // Prevent reconnect on unmount
                socket.close();
            }
            if (timeoutId) clearTimeout(timeoutId);
        };
    }, [url]);

    // Send Frame Loop
    useEffect(() => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        const sendFrame = () => {
            if (socketRef.current?.readyState === WebSocket.OPEN && videoRef.current) {
                canvas.width = 640;
                canvas.height = 480;
                ctx.drawImage(videoRef.current, 0, 0, 640, 480);
                const base64 = canvas.toDataURL('image/jpeg', 0.6); // Compress slightly
                socketRef.current.send(base64);
            }
        };

        const intervalId = setInterval(sendFrame, 2000); // 2 seconds interval
        return () => clearInterval(intervalId);
    }, []);

    return { isConnected, data, alerts, videoRef };
};
