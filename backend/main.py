from fastapi import FastAPI, WebSocket, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from fastapi.concurrency import run_in_threadpool
import uvicorn
import base64
import json
import cv2
from datetime import datetime
from database.db import init_db, add_authorized_user, get_authorized_users, log_event, get_recent_logs
from ai.face_auth import get_face_encoding, recognize_face, get_frame_encodings
from ai.detection import process_frame
from reports.pdf_generator import generate_pdf_report
from alerts.telegram_bot import send_telegram_alert

app = FastAPI(title="Smart Surveillance API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

known_users = []

@app.on_event("startup")
async def startup_event():
    init_db()
    global known_users
    known_users = get_authorized_users()
    print(f"Loaded {len(known_users)} authorized users.")

@app.post("/register-authorized")
async def register_user(username: str = Form(...), file: UploadFile = File(...)):
    print(f"Registering user: {username}")
    contents = await file.read()
    encoding = await run_in_threadpool(get_face_encoding, contents)
    
    if encoding is None:
        raise HTTPException(status_code=400, detail="No face detected in image")
        
    if add_authorized_user(username, encoding):
        global known_users
        known_users = get_authorized_users()
        return {"status": "success", "message": f"User {username} registered"}
    else:
        raise HTTPException(status_code=500, detail="Database error")

@app.get("/download-report")
async def download_report():
    logs = get_recent_logs(100)
    stats = {
        "total_detections": len(logs),
        "fire_incidents": sum(1 for l in logs if "fire" in l["type"].lower()),
        "unauthorized_entries": sum(1 for l in logs if "unauthorized" in l["type"].lower()),
        "animal_count": sum(1 for l in logs if "animal" in l["type"].lower()),
    }
    
    pdf_buffer = await run_in_threadpool(generate_pdf_report, stats, logs)
    return StreamingResponse(
        pdf_buffer, 
        media_type="application/pdf", 
        headers={"Content-Disposition": f"attachment; filename=surveillance_report_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"}
    )

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket.accept()
    print("WebSocket connected")
    
    try:
        while True:
            data = await websocket.receive_text()
            if data == "PING":
                print("PING received")
                await websocket.send_text(json.dumps({"status": "pong"}))
                continue
            
            # The original code had data_str, which is now 'data'
            # The original code also split by comma and then base64 decoded.
            # Assuming the PING check is the primary change and the rest of the logic should remain.
            data_to_process = data
            if "," in data_to_process:
                data_to_process = data_to_process.split(",")[1]
            
            image_bytes = base64.b64decode(data_to_process)
            
            detections, frame = await run_in_threadpool(process_frame, image_bytes)
            
            if frame is None:
                continue
                
            alerts = []
            person_found = False
            
            for d in detections:
                 if d['type'] == 'fire':
                     alerts.append("FIRE DETECTED")
                     # Trigger Async Telegram Alert
                     await run_in_threadpool(send_telegram_alert, "FIRE DETECTED", "Camera 01", "Immediate action required. Fire detected by surveillance system.", "fire")
                     
                 elif 'Animal' in d['type'] and 'Wild' in d['type']: # Specific for Wild Animals
                     alerts.append(f"{d['type']} Spotted")
                     await run_in_threadpool(send_telegram_alert, "Wild Animal Spotted", "Camera 01", f"Wild animal detected: {d['label']}", "animal")
                     
                 elif 'Animal' in d['type']: # Other animals
                     alerts.append(f"{d['type']} Spotted")
                     
                 elif d['type'] == 'person':
                     person_found = True
            
            alerts = list(set(alerts))
            
            if len(detections) > 0:
                print(f"Detections: {len(detections)} | Person Found: {person_found}")

            auth_status = "Monitoring..."
            
            if person_found:
                # Robust encoding extraction
                print("Attempting to get frame encodings...")
                frame_encodings = await run_in_threadpool(get_frame_encodings, frame)
                print(f"Encodings found: {len(frame_encodings)}")
                
                if frame_encodings:
                    found_names = []
                    for enc in frame_encodings:
                        name = recognize_face(enc, known_users)
                        if name: found_names.append(name)
                        else: found_names.append("Unauthorized")
                        
                    print(f"Found names: {found_names}")
                    
                    if "Unauthorized" in found_names:
                        auth_status = "Unauthorized"
                        alerts.append("Unauthorized Person Detected")
                        await run_in_threadpool(send_telegram_alert, "Unauthorized Person Detected", "Camera 01", "Unauthorized person detected in secure zone.", "unauthorized")
                    elif found_names:
                        auth_status = f"Authorized: {', '.join(found_names)}"

            print(f"Auth Status: {auth_status}")
            
            response = {
                "detections": detections,
                "alerts": alerts,
                "auth_status": auth_status,
                "timestamp": datetime.now().strftime("%I:%M:%S %p")
            }
            
            for alert in alerts:
                log_event(response["timestamp"], alert, "Camera 01", 99)
                
            await websocket.send_text(json.dumps(response))
            
    except Exception as e:
        print(f"WS Error: {e}")
        pass

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
