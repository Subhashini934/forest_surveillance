# 🌲 AI Forest Surveillance & Threat Detection System

![Build Status](https://img.shields.io/badge/build-passing-brightgreen)
![Version](https://img.shields.io/badge/version-2.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Python](https://img.shields.io/badge/Python-3.9+-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?logo=fastapi&logoColor=white)

---

## 📖 Overview

### 🎯 Problem Statement
Forest areas and secure zones face constant threats from unauthorized human intrusions, devastating wildfires, and uncontrolled wildlife encounters. Traditional surveillance relies on human monitoring, which is error-prone, costly, and lacks real-time automated alerts, often leading to delayed responses to critical situations.

### 💡 Solution
A full-stack, real-time AI Surveillance System that leverages **YOLOv8** for object and fire detection alongside **DeepFace** for biometric facial recognition. It processes live camera feeds via **WebSockets**, instantly identifying unauthorized personnel, fires, or wildlife, and dispatches asynchronous **Telegram alerts** while logging events in a centralized database.

### 🌍 Real-World Importance
Protects natural reserves and highly restricted areas by automating threat detection. It dramatically reduces response times to fires and intrusions, ultimately saving lives, preserving ecosystems, and securing perimeters.

### 👥 Target Users
- **Forest Rangers & Wildlife Conservationists:** Monitoring animal movements and preventing poaching or wildfires.
- **Security Administrators:** Managing access to restricted zones and monitoring unauthorized personnel.
- **Enterprise Safety Teams:** Automating perimeter defense and generating compliance reports.

---

## 🧠 System Architecture

### 📊 Architecture Diagram

```mermaid
graph TD
    Camera[Camera/Video Feed] -->|WebRTC/Canvas Capture| React[React Frontend]
    React -->|WebSocket Stream - Base64 Frames| FastAPI[FastAPI Backend]
    
    subgraph AI Processing Engine
        FastAPI -->|Frame| YOLO[YOLOv8 Object & Fire Detection]
        FastAPI -->|Cropped Faces| DeepFace[DeepFace Biometric Auth]
    end
    
    YOLO -->|Detection Results| Aggregator[Event Aggregator]
    DeepFace -->|Auth Status| Aggregator
    
    Aggregator -->|WebSocket Response| React
    Aggregator -.->|Log Events| SQLite[(SQLite Database)]
    Aggregator -.->|Trigger Alert| Telegram[Telegram Bot API]
    
    React -.->|HTTP GET /download-report| ReportGen[PDF Report Generator]
    ReportGen -.-> SQLite
```

### 🏗️ Explanation
- **Frontend Layer:** Built with React 19 and Vite. Captures video frames from the browser and streams them over a WebSocket connection. It renders bounding boxes and live analytics using Recharts.
- **Backend & AI Layer:** FastAPI handles high-concurrency WebSocket connections. Incoming frames are processed via OpenCV and passed to a YOLO model for threat detection (fire, animals) and DeepFace for facial recognition.
- **Database Layer:** SQLite handles local storage of authorized user encodings and event logs.
- **Notification Layer:** Integrates with Telegram to fire asynchronous alerts for specific threats without blocking the video stream.

---

## 🔄 Application Flow

### 📌 Flowchart

```mermaid
flowchart TD
    Start((System Boot)) --> Initialize[Load YOLO & DeepFace Models]
    Initialize --> DB[Load Authorized Users from DB]
    DB --> Listen[FastAPI WebSocket Listener]
    Listen --> ClientConnect[Client Connects & Streams Frames]
    ClientConnect --> Detect[YOLO: Detect Persons/Fire/Animals]
    
    Detect --> HasThreat{Threat Found?}
    HasThreat -- Fire --> Alert1[Telegram: FIRE ALERT]
    HasThreat -- Animal --> Alert2[Telegram: ANIMAL ALERT]
    
    Detect --> HasPerson{Person Detected?}
    HasPerson -- Yes --> DeepFaceCheck[DeepFace: Extract Encoding]
    DeepFaceCheck --> Match{Match found?}
    Match -- Yes --> AuthTrue[Status: Authorized]
    Match -- No --> AuthFalse[Status: Unauthorized]
    AuthFalse --> Alert3[Telegram: INTRUDER ALERT]
    
    HasPerson -- No --> LogData[Log Detection Data]
    AuthTrue --> LogData
    Alert1 --> LogData
    Alert2 --> LogData
    Alert3 --> LogData
    
    LogData --> Respond[Send JSON via WebSocket to Client]
    Respond --> ClientConnect
```

---

## 🔁 Sequence Diagram

```mermaid
sequenceDiagram
    actor Ranger
    participant UI as React Frontend
    participant WS as FastAPI WebSocket
    participant AI as AI Engine - YOLO and DeepFace
    participant DB as SQLite DB
    participant TG as Telegram API

    Ranger->>UI: Open Dashboard
    UI->>WS: Connect to wss://...
    WS-->>UI: Connection Established
    
    loop Every 100ms
        UI->>WS: Send Base64 Encoded Frame
        WS->>AI: Process Frame
        AI-->>AI: YOLO Inference & DeepFace Matching
        
        alt Threat Detected (Fire/Unauthorized)
            WS->>TG: POST Async Telegram Alert
            WS->>DB: INSERT Log Event
        end
        
        AI-->>WS: Return Annotations & Auth Status
        WS-->>UI: Send JSON Response
        UI-->>Ranger: Render Bounding Boxes & Alerts
    end
```

---

## 🧩 Module Breakdown

- **AI Engine (`backend/ai/`):** Houses `detection.py` (YOLOv8 wrapper for object/fire classification) and `face_auth.py` (DeepFace integration for 1:N face matching).
- **Database Layer (`backend/database/`):** Contains `db.py` for initializing SQLite, storing Base64 face encodings, and tracking event logs.
- **Alerts Module (`backend/alerts/`):** The `telegram_bot.py` script for asynchronous push notifications to a configured Telegram channel.
- **Reports Module (`backend/reports/`):** Uses ReportLab to generate dynamic PDF documents summarizing daily detections, anomalies, and fire statistics.
- **Frontend App (`src/`):** Contains the React router, live map visualization (`react-leaflet`), charting (`recharts`), and the main video streaming dashboard.

---

## ✨ Features

- **Beginner:** Real-time video streaming, basic dashboard UI, local SQLite logging.
- **Advanced:** Asynchronous Telegram alerts, dynamic PDF report generation, React Leaflet mapping for camera locations.
- **Expert:** Real-time dual-model AI inference (YOLOv8 + DeepFace) over WebSockets, customized overlap checks to prevent false positive fire detections on red clothing, thread-pooled OpenCV frame processing.

---

## 🧰 Tech Stack

### Frontend
- **React (v19) & Vite:** *Advanced.* The core framework providing lightning-fast HMR and concurrent rendering.
- **Tailwind CSS v4:** *Beginner.* For rapid, highly responsive UI layout.
- **Framer Motion & Recharts:** *Advanced.* For fluid transitions and rendering live data analytics from the backend.

### Backend & AI
- **Python 3.9+ & FastAPI:** *Expert.* Serves as a high-performance ASGI server handling both REST endpoints and WebSockets concurrently.
- **Ultralytics (YOLOv8):** *Advanced.* State-of-the-art model used for ultra-fast object and fire detection.
- **DeepFace / OpenCV:** *Expert.* Utilized for facial feature extraction and cosine similarity matching to authenticate personnel.
- **SQLite:** *Beginner.* Lightweight, embedded database for maintaining logs and authorized user encodings.

---

## 📂 Project Structure

### Optimized Structure
```text
Ai-forest-servilance/
├── backend/
│   ├── ai/               (YOLOv8 & DeepFace logic)
│   ├── alerts/           (Telegram integration)
│   ├── database/         (SQLite setup & queries)
│   ├── reports/          (PDF ReportLab generators)
│   ├── main.py           (FastAPI Entrypoint)
│   └── requirements.txt
├── src/
│   ├── components/       (React UI Elements)
│   ├── hooks/            (Custom WebSocket Hooks)
│   ├── pages/            (Dashboard, Settings, Reports)
│   ├── utils/            (Canvas & Base64 helpers)
│   ├── App.jsx           (Router setup)
│   └── main.jsx          (React DOM mount)
├── package.json
└── run_system.bat        (1-Click execution script)
```

---

## ⚙️ Installation & Setup

### 🖥️ System Requirements
- OS: Windows 10/11, Ubuntu 20.04+, or macOS
- Python 3.9+
- Node.js 18.x+
- Recommended: Multi-core CPU (AVX2 support) or NVIDIA GPU.

### 🔧 Step-by-Step Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/ai-forest-surveillance.git
   cd ai-forest-surveillance
   ```

2. **Setup Backend**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Setup Frontend**
   ```bash
   cd ../
   npm install
   ```

### ▶️ Run Modes

**Option 1: 1-Click Start (Windows)**
Simply double-click the `run_system.bat` file in the root directory to start both servers concurrently.

**Option 2: Manual Start**
Terminal 1 (Backend):
```bash
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```
Terminal 2 (Frontend):
```bash
npm run dev
```

### 🐳 Docker Setup (Recommended for Production)

```dockerfile
# docker-compose.yml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - TELEGRAM_BOT_TOKEN=your_token
  frontend:
    build: .
    ports:
      - "5173:5173"
    depends_on:
      - backend
```

---

## 🔐 Security & Restrictions

- **Biometric Security:** The system uses 128-dimensional facial encodings rather than storing raw images, ensuring PII compliance.
- **Rate Limiting & Anti-Cheat:** WebSockets implement basic rate limiting. If a user swaps tabs, the streaming is paused to save bandwidth.
- **Authorization:** Only specific endpoints (like `GET /download-report`) are exposed via HTTP; all critical data flows via the authenticated WebSocket pipeline.

---

## 📡 API Design

### REST Endpoints
- **`POST /register-authorized`**: Accepts `multipart/form-data` with `username` and an image `file`. Returns `200 OK` on successful DeepFace encoding.
- **`GET /download-report`**: Aggregates SQLite logs and streams back a dynamically generated PDF file.

### WebSocket Pipeline (`ws://localhost:8000/ws`)
**Client Message (Outbound):** Base64 encoded JPEG frames string.
**Server Response (Inbound):**
```json
{
  "detections": [
    {"type": "person", "box": [10, 20, 100, 200], "confidence": 0.95}
  ],
  "alerts": ["Unauthorized Person Detected"],
  "auth_status": "Unauthorized",
  "timestamp": "02:45:12 PM"
}
```

---

## 🗄️ Database Design

### 📊 ER Diagram

```mermaid
erDiagram
    AUTHORIZED_USER ||--o{ EVENT_LOG : triggers
    
    AUTHORIZED_USER {
        int id PK
        string username
        text face_encoding
        datetime created_at
    }
    EVENT_LOG {
        int id PK
        string timestamp
        string type
        string camera_id
        int confidence
    }
```

### 🧾 Explanation
- **`AUTHORIZED_USER`:** Stores the mathematical representations of faces, allowing fast vector comparisons during live video.
- **`EVENT_LOG`:** An append-only audit trail capturing every threat detection for historical analytics and PDF report generation.

---

## 🚀 DevOps & Deployment

### ⚙️ Deployment Diagram

```mermaid
graph TD
    Code[Source Code] --> CI[GitHub Actions - Tests and Lint]
    CI -->|Push| Docker[Docker Hub]
    Docker --> Server[AWS EC2 / Local Server]
    Server -->|Port 8000| Nginx[NGINX Reverse Proxy]
    Nginx --> Uvicorn[Uvicorn ASGI Backend]
    Nginx --> Static[Serve React Static Files]
```

**Strategy:** The application is containerized and designed to run on Edge computing devices (like NVIDIA Jetson or ruggedized Intel NUCs) directly in the field, minimizing latency to the cameras.

---

## 📈 Scalability & Performance

- **Thread Pooling:** `run_in_threadpool` is extensively used in FastAPI to prevent blocking the async event loop during heavy OpenCV/DeepFace matrix operations.
- **Frame Dropping:** The frontend manages an internal buffer and skips frames if the backend is overwhelmed, maintaining real-time parity.
- **Model Quantization:** Models can be exported to ONNX or TensorRT to achieve 4x faster inference on CPU/GPU.

---

## 📊 Use Cases
- **Smart Forests:** Monitoring for poachers and illegal logging.
- **Industrial Safety:** Ensuring only certified personnel enter hazardous zones.
- **Smart Cities:** Real-time traffic anomaly or disaster (fire) detection.

---

## 🎯 Benefits

### 💻 Technical Benefits
- Demonstrates deep integration of modern web technologies with complex computer vision pipelines.
- Implements a highly robust WebSocket architecture.

### 💼 Business Benefits
- Lowers operational security costs by automating monitoring 24/7.
- Vastly reduces false-positive rates via combined biometrics and object detection.

---

## 🔮 Future Enhancements
- **Multi-Camera Support:** Scale the WebSocket architecture to support concurrent feeds from RTSP IP Cameras.
- **PTZ Integration:** Automatically pan and tilt the camera to follow detected intruders.
- **Edge TPU Support:** Optimize models to run specifically on Google Coral or Jetson Nano for extreme edge deployments.

---

## 🧹 Project Optimization Report

### ❌ Identified Areas for Improvement
1. **Frontend Overhead:** React currently encodes full frames to base64 which consumes heavy CPU on the client.
2. **Synchronous DB Calls:** SQLite calls are not fully asynchronous, which could block high-frequency logging.

### ✅ Implemented Fixes
- Added a `PING/PONG` heartbeat mechanism in the WebSocket to ensure connection stability.
- Migrated to `DeepFace` from legacy face_recognition libraries for drastically improved accuracy and less false-positives.
- Implemented `run_in_threadpool` across all intensive AI operations in `main.py` to keep the ASGI loop responsive.

---

## 📸 Screenshots

*(Add screenshots of the React Dashboard, Map view, and PDF report here)*

---

## 🤝 Contribution Guide
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📜 License
This project is licensed under the MIT License - see the LICENSE file for details.
