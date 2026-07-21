from ultralytics import YOLO
import cv2
import numpy as np

model = YOLO('yolov8s.pt')

DOMESTIC_CLASSES = [15, 16, 17, 18, 19] # cat, dog, horse, sheep, cow
WILD_CLASSES = [20, 21, 22, 23, 14]     # elephant, bear, zebra, giraffe, bird

def detect_fire_color(frame):
    # Improved fire detection targeting high intensity yellow/orange
    # Avoids skin tones (which are usually lower saturation/value)
    
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    
    # Range for bright yellow/orange (Fire)
    # Hue: 0-35 (Red to Yellow)
    # Saturation: 150-255 (Vibrant)
    # Value: 200-255 (Very Bright)
    lower = np.array([0, 150, 180], dtype="uint8")
    upper = np.array([35, 255, 255], dtype="uint8")
    mask = cv2.inRange(hsv, lower, upper)
    
    # Require a significant area (approx 2% of 640x480 = ~6000 pixels)
    # to avoid noise triggered by a lamp or small object
    if cv2.countNonZero(mask) > 5000:
        # Return bounding box of the fire
        contours, _ = cv2.findContours(mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        if contours:
            largest = max(contours, key=cv2.contourArea)
            x, y, w, h = cv2.boundingRect(largest)
            return [x, y, x+w, y+h] # xyxy format
            
        return None

def calculate_iou(box1, box2):
    # box: [x1, y1, x2, y2]
    x1 = max(box1[0], box2[0])
    y1 = max(box1[1], box2[1])
    x2 = min(box1[2], box2[2])
    y2 = min(box1[3], box2[3])

    intersection_area = max(0, x2 - x1) * max(0, y2 - y1)
    
    box1_area = (box1[2] - box1[0]) * (box1[3] - box1[1])
    
    # Check if fire is mostly inside the person/object (e.g., > 50% overlap)
    if box1_area > 0:
        return intersection_area / box1_area
    return 0

def process_frame(frame_bytes):
    try:
        nparr = np.frombuffer(frame_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        # Resize for performance as requested
        img_resized = cv2.resize(img, (640, 480))
        
        results = model(img_resized, conf=0.4, verbose=False)
        
        detections = []
        person_boxes = []
        
        for r in results:
            boxes = r.boxes
            for box in boxes:
                cls = int(box.cls[0])
                conf = float(box.conf[0])
                label = model.names[cls]
                
                print(f"Detected: {label} (Class ID: {cls}) - Conf: {conf}", flush=True)
                
                det_type = "object"
                if cls == 0: 
                    det_type = "person"
                    person_boxes.append(box.xyxy[0].tolist())
                elif cls in DOMESTIC_CLASSES:
                    det_type = "Domestic Animal"
                elif cls in WILD_CLASSES:
                    det_type = "Wild Animal"
                else:
                    continue 

                detections.append({
                    "type": det_type,
                    "label": label,
                    "confidence": int(conf*100),
                    "box": box.xyxy[0].tolist()
                })

        fire_box = detect_fire_color(img_resized)
        if fire_box:
            # Check for overlap with any person
            is_false_positive = False
            for p_box in person_boxes:
                overlap = calculate_iou(fire_box, p_box)
                if overlap > 0.3: # If > 30% of fire box is inside a person box
                    is_false_positive = True
                    break
            
            if not is_false_positive:
                detections.append({
                    "type": "fire",
                    "label": "FIRE",
                    "confidence": 99,
                    "box": fire_box
                })
            
        return detections, img_resized
        
    except Exception as e:
        print(f"Detection Error: {e}")
        return [], None
