from flask import Flask, request, redirect, url_for, send_file, render_template
from ultralytics import YOLO
from PIL import Image
import io
import numpy as np
import base64

app = Flask(__name__)

# Load YOLOv8 model
model = YOLO('best.pt')  # Replace with the path to your YOLOv8 .pt file

@app.route('/')
def home():
    return '''
    <h1>Upload an Image for Detection</h1>
    <form method="POST" action="/predict" enctype="multipart/form-data">
      <input type="file" name="image" accept="image/*" required>
      <button type="submit">Upload and Detect</button>
    </form>
    '''

@app.route('/predict', methods=['POST'])
def predict():
    # Check if an image is uploaded
    if 'image' not in request.files:
        return redirect(url_for('home'))

    file = request.files['image']
    if file.filename == '':
        return redirect(url_for('home'))

    # Open the image file
    img = Image.open(file.stream)

    # Run the YOLO model on the image
    results = model(img)

    # Render the results and convert to PIL image
    annotated_image = results[0].plot()
    annotated_image = Image.fromarray(annotated_image)

    # Convert image to bytes
    img_bytes = io.BytesIO()
    annotated_image.save(img_bytes, format='JPEG')
    img_bytes.seek(0)

    # Encode image to base64
    img_base64 = base64.b64encode(img_bytes.getvalue()).decode('utf-8')

    # Pass the base64 image to the HTML template
    return render_template('./result.html', img_data=img_base64)

if __name__ == '__main__':
    app.run(debug=True)
