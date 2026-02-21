from flask import Flask, request, Response
from flask_cors import CORS
import numpy as np
from ultralytics import YOLO
from io import BytesIO
from PIL import Image
from pymongo import MongoClient
from bson import ObjectId  # Ensure ObjectId is imported
from datetime import datetime
from file_manager import upload_file_to_s3, generate_unique_filename, delete_file_from_s3
from database import fetch_sidebar, insert_record, fetch_record, fetch_images_of_record, delete_record
import os
import concurrent.futures
import base64
import pytz

app = Flask(__name__)

CORS(app, expose_headers=["Classes", 'ObjectId'], resources={r"/*": {"origins": "http://localhost:3000"}})

# MongoDB Configuration
MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/rock_database")
client = MongoClient(MONGO_URI)
db = client["rock_database"]
collection = db['rock_collection']

# AWS S3 Configuration
S3_BUCKET = "rock-capstone"
S3_REGION = "us-east-1"

# Load the YOLOv8 model
model = YOLO("./yolov11m_best.pt")

@app.route('/')
def home():
    return '<p>Welcome</p>'

def save_results_async(original_image, annotated_image, original_filename, annotated_filename, detections, current_time, width, height, crusher_type):
    try:
        # Upload images to S3
        original_image_url = upload_file_to_s3(original_image, S3_BUCKET, f"original/{original_filename}")
        annotated_image_url = upload_file_to_s3(annotated_image, S3_BUCKET, f"result/{annotated_filename}")

        # Save metadata in the database
        insert_record(
            db=db,
            original_image_url=original_image_url,
            annotated_image_url=annotated_image_url,
            detections=detections,
            current_time=current_time,
            image_width=width,
            image_height=height,
            crusher_type=crusher_type
        )
        print("Results saved successfully to S3 and database.")
    except Exception as e:
        print(f"Error in background processing: {e}")

@app.route('/sidebar', methods=['GET'])
def fetch_sidebar_data():
    try:
        objects = fetch_sidebar(db)
        for obj in objects:
            if obj.get('result_image') and not obj['result_image'].startswith("https://"):
                obj['annotated_image_url'] = f"https://{S3_BUCKET}.s3.{S3_REGION}.amazonaws.com/result/{obj['result_image']}"
            else:
                obj['annotated_image_url'] = obj.get('result_image', None)
        
        return {"objects": objects}, 200
    except Exception as e:
        print(f"Error fetching sidebar data: {e}")
        return {"error": f"Failed to fetch objects: {e}"}, 500

@app.route('/history/<id>', methods=['GET'])
def fetch_history_record(id):
    try:
        if not ObjectId.is_valid(id):
            return {"error": "Invalid ID format"}, 400

        record = fetch_record(db, id)
        if not record:
            return {"error": "Record not found"}, 404

        # Include full URL for the annotated image
        if record.get('result_image') and not record['result_image'].startswith("https://"):
            record['annotated_image_url'] = f"https://{S3_BUCKET}.s3.{S3_REGION}.amazonaws.com/result/{record['result_image']}"
        else:
            record['annotated_image_url'] = record.get('result_image', None)

        # Include full URL for the original image
        if record.get('original_image') and not record['original_image'].startswith("https://"):
            record['original_image_url'] = f"https://{S3_BUCKET}.s3.{S3_REGION}.amazonaws.com/original/{record['original_image']}"
        else:
            record['original_image_url'] = record.get('original_image', None)

        # Add image dimensions to the response
        record['image_dimensions'] = {
            "width": record.get('image_width', None),
            "height": record.get('image_height', None)
        }

        return {"object": record}, 200
    except Exception as e:
        print(f"Error fetching history record: {e}")
        return {"error": f"Failed to fetch the object: {e}"}, 500

@app.route('/delete/<id>', methods=['DELETE'])
def delete_object(id):
    try:
        # Fetch associated images for the record
        images = fetch_images_of_record(db, id)
        if not images:
            return {"error": f"Record with ID {id} not found"}, 404

        # Delete original image from S3
        if 'original_image' in images:
            original_deleted = delete_file_from_s3(S3_BUCKET, images['original_image'])
            if not original_deleted:
                return {"error": "Failed to delete original image from S3"}, 500

        # Delete result image from S3
        if 'result_image' in images:
            result_deleted = delete_file_from_s3(S3_BUCKET, images['result_image'])
            if not result_deleted:
                return {"error": "Failed to delete result image from S3"}, 500

        # Delete the record from the database
        record_deleted = delete_record(db, id)
        if not record_deleted:
            return {"error": f"Failed to delete record with ID {id} from the database"}, 500

        # All operations succeeded
        return {"message": f"Record with ID {id} and associated files deleted successfully"}, 200

    except Exception as e:
        print(f"Could not complete delete API: {e}")
        return {"error": f"An unexpected error occurred: {str(e)}"}, 500

# API that classifies and saves the data in the background
@app.route('/classify', methods=['POST'])
def classify_image():
    if 'image' not in request.files:
        return {'error': 'No image uploaded'}, 400

    image_file = request.files['image']
    image = Image.open(image_file.stream).convert('RGB')
    width, height = image.size
    image_np = np.array(image)

    # Get selected crusher type
    crusher_type = request.form.get("crusherType", "No Selection")  # Default to 'No Selection'
    
    # Get confidence threshold from request (default to 50%)
    confidence_threshold = float(request.form.get("confidenceThreshold", 50)) / 100

    results = model(image_np)

    # Filter detections by confidence score
    filtered_boxes = [box for box in results[0].boxes if float(box.conf[0].item()) >= confidence_threshold]
    results[0].boxes = filtered_boxes  # Only keep boxes above the threshold

    annotated_image = results[0].plot()

    original_image_io = BytesIO()
    annotated_image_io = BytesIO()
    image.save(original_image_io, format="JPEG")
    Image.fromarray(annotated_image).save(annotated_image_io, format="JPEG")
    original_image_io.seek(0)
    annotated_image_io.seek(0)

    detections = []
    for box in filtered_boxes:
        bbox = box.xyxy[0].tolist()
        class_id = int(box.cls[0].item())
        confidence = float(box.conf[0].item())

        detections.append({
            "class": model.names[class_id],
            "confidence": confidence,
            "bounding_box": {
                "x1": bbox[0],
                "y1": bbox[1],
                "x2": bbox[2],
                "y2": bbox[3]
            },
            "crusher_type": crusher_type  # Store the selected crusher type
        })

    pacific_tz = pytz.timezone('America/Vancouver')
    current_time = datetime.now(pacific_tz)
    original_filename = generate_unique_filename("original.jpg", current_time)
    annotated_filename = generate_unique_filename("result.jpg", current_time)

    executor = concurrent.futures.ThreadPoolExecutor()
    executor.submit(
        save_results_async,
        original_image_io.getvalue(),
        annotated_image_io.getvalue(),
        original_filename,
        annotated_filename,
        detections,
        current_time,
        width,
        height,
        crusher_type
    )

    return {
        "detections": detections,
        "annotated_image": f"data:image/jpeg;base64,{base64.b64encode(annotated_image_io.getvalue()).decode('utf-8')}",
        "timestamp": current_time.isoformat(),
        "image_dimensions": {"width": width, "height": height},
        "crusher_type": crusher_type
    }, 200

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001, debug=True)