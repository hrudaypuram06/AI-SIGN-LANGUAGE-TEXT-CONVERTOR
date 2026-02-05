# How to Run the AI Sign Language Converter

Follow these steps to get the application up and running on your local machine.

### 1. Prerequisites
- Python 3.10 or higher.
- A functional webcam.

### 2. Install Dependencies
Run the following command in your terminal:
```bash
pip install fastapi uvicorn mediapipe opencv-python-headless python-multipart
```

### 3. Start the Server
Navigate to the project directory and run:
```bash
python main.py
```
You should see output indicating that the server is running on `http://0.0.0.0:8000`.

### 4. Access the Application
- Open your web browser.
- Go to [http://localhost:8000](http://localhost:8000).
- Click the **"Start Camera"** button and allow camera access.

### 5. Using the App
- Position yourself in front of the camera.
- Perform gestures (like thumb up, open palm, or victory sign).
- The detected text will appear in the right-hand panel.
- Use the **Copy**, **Save**, or **Clear** buttons to manage your transcript.
