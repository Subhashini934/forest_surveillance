import numpy as np
import cv2
import os

try:
    from deepface import DeepFace
    USE_DEEPFACE = True
    print("DeepFace loaded successfully.")
except Exception as e:
    USE_DEEPFACE = False
    print(f"WARNING: DeepFace not available ({e}). Using basic OpenCV fallback.")

def get_face_encoding(image_bytes):
    """
    Converts base64/bytes image to encoding (for registration).
    Returns: list (embedding) or None
    """
    try:
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None: return None
        
        if USE_DEEPFACE:
            # Use VGG-Face model by default, enforce_detection=False to avoid errors on bad crops
            embeddings = DeepFace.represent(img_path=img, model_name="VGG-Face", enforce_detection=True)
            if embeddings:
                return embeddings[0]["embedding"]
                
    except Exception as e:
        print(f"Face extraction error: {e}")
        
    return _get_fallback_encoding(img, force_return=False)

def get_frame_encodings(frame):
    """
    Extracts all face encodings from a frame (for realtime detection).
    Returns: list of encodings
    """
    try:
        if frame is None: 
            print("Frame is None in get_frame_encodings")
            return []
        
        if USE_DEEPFACE:
            # multiple faces
            try:
                print("Calling DeepFace.represent...")
                embeddings_objs = DeepFace.represent(img_path=frame, model_name="VGG-Face", enforce_detection=False)
                print(f"DeepFace found {len(embeddings_objs)} faces.")
                return [obj["embedding"] for obj in embeddings_objs]
            except Exception as df_err:
                print(f"DeepFace error: {df_err}")
                return []
                
    except Exception as e:
        print(f"Frame encoding error: {e}")
        
    print("Using fallback encodings.")
    return _get_fallback_encodings_multi(frame)

# Fallback Helper Functions (Keep for robustness if DeepFace fails/not installed)

def _detect_faces_fallback(gray):
    cascades = [
        'haarcascade_frontalface_default.xml',
        'haarcascade_frontalface_alt.xml',
        'haarcascade_frontalface_alt2.xml',
        'haarcascade_profileface.xml'
    ]
    
    for cascade_name in cascades:
        path = cv2.data.haarcascades + cascade_name
        if not os.path.exists(path): continue
        
        cascade = cv2.CascadeClassifier(path)
        faces = cascade.detectMultiScale(gray, 1.1, 4)
        if len(faces) > 0:
            return faces
            
    return []

def _get_fallback_encoding(img, force_return=False):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    faces = _detect_faces_fallback(gray)
    
    if len(faces) > 0:
        (x, y, w, h) = max(faces, key=lambda f: f[2] * f[3])
        return _compute_histogram(img[y:y+h, x:x+w])
        
    if force_return:
        h, w = img.shape[:2]
        cx, cy = w // 2, h // 2
        dw, dh = w // 4, h // 4 
        x1, y1 = max(0, cx - dw), max(0, cy - dh)
        x2, y2 = min(w, cx + dw), min(h, cy + dh)
        return _compute_histogram(img[y1:y2, x1:x2])
        
    return None

def _get_fallback_encodings_multi(img):
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    faces = _detect_faces_fallback(gray)
    
    encodings = []
    for (x, y, w, h) in faces:
        encodings.append(_compute_histogram(img[y:y+h, x:x+w]))
    return encodings

def _compute_histogram(face_roi):
    try:
        hist = cv2.calcHist([face_roi], [0, 1, 2], None, [8, 8, 8], [0, 256, 0, 256, 0, 256])
        return hist.flatten()
    except:
        return np.zeros(512)

def recognize_face(unknown_encoding, known_users):
    """
    Compares unknown encoding with list of known users.
    Returns: username or None
    """
    if unknown_encoding is None or not known_users:
        return None

    try:
        if USE_DEEPFACE:
             # DeepFace embeddings (VGG-Face) are typically 2622 or 4096 floats
             # Fallback histograms are 512 floats
             
             is_deepface_encoding = len(unknown_encoding) > 1000
             
             if is_deepface_encoding:
                 import scipy.spatial.distance as dst
                 
                 best_match = None
                 min_dist = 0.40 # Threshold for VGG-Face cosine/euclidean
                 
                 for user in known_users:
                     known_enc = np.array(user['encoding'])
                     if len(known_enc) < 1000: continue # Skip old/fallback encodings
                     
                     # Cosine distance
                     distance = dst.cosine(unknown_encoding, known_enc)
                     print(f"Distance to {user['username']}: {distance}")
                     
                     if distance < min_dist:
                         min_dist = distance
                         best_match = user['username']
                 
                 print(f"Best match: {best_match} (dist: {min_dist})")
                 return best_match
        
        # Fallback comparison (Histograms)
        best_match = None
        best_score = 0.5 
        
        for user in known_users:
             known_enc = np.array(user['encoding'])
             if len(known_enc) == 512:
                 score = cv2.compareHist(np.array(unknown_encoding, dtype=np.float32), np.array(known_enc, dtype=np.float32), cv2.HISTCMP_CORREL)
                 if score > best_score:
                     best_score = score
                     best_match = user['username']
                     
        return best_match
        
    except Exception as e:
        print(f"Recognition error: {e}")
        return None
