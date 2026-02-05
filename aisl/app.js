/**
 * AI Sign Language Converter: Ultra-Fast Module Edition
 * Uses MediaPipe ES Modules for maximum stability and speed (60 FPS).
 */

import {
    GestureRecognizer,
    FilesetResolver
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/vision_bundle.mjs";

const video = document.getElementById('video-feed');
const startBtn = document.getElementById('start-btn');
const placeholder = document.getElementById('feed-placeholder');
const statusBadge = document.getElementById('camera-status');
const statusText = document.getElementById('status-text');
const textOutput = document.getElementById('text-output');
const wordCount = document.getElementById('word-count');
const clearBtn = document.getElementById('clear-btn');
const copyBtn = document.getElementById('copy-btn');
const saveBtn = document.getElementById('save-btn');

let gestureRecognizer;
let runningMode = "VIDEO";
let isStreaming = false;
let streamInstance = null;
let lastVideoTime = -1;
let detectedWords = [];
let lastDetectionTime = 0;
const DETECTION_THRESHOLD = 800;

// Initialize MediaPipe Gesture Recognizer
const createGestureRecognizer = async () => {
    try {
        startBtn.disabled = true;
        startBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading AI...';

        console.log("📦 Loading MediaPipe Fileset...");
        const vision = await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
        );

        console.log("🧠 Creating Gesture Recognizer...");
        gestureRecognizer = await GestureRecognizer.createFromOptions(vision, {
            baseOptions: {
                modelAssetPath: "gesture_recognizer.task",
                delegate: "GPU"
            },
            runningMode: runningMode,
            numHands: 1,
            minHandDetectionConfidence: 0.6,
            minHandPresenceConfidence: 0.6,
            minTrackingConfidence: 0.6
        });

        console.log("✅ AI Model Ready Locally");
        statusText.innerText = "Ready";
        startBtn.disabled = false;
        startBtn.innerHTML = '<i class="fas fa-video"></i> Start Camera';
    } catch (err) {
        console.error("❌ Failed to load AI model:", err);
        startBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Model Error';
        startBtn.disabled = false;
        statusText.innerText = "Error";
    }
};

// Start initialization on page load
createGestureRecognizer();

function updateTextOutput(word, score) {
    const now = Date.now();

    // Only accept high-confidence gestures
    if (score < 0.65) return;

    if (detectedWords.length === 0 ||
        detectedWords[detectedWords.length - 1] !== word ||
        (now - lastDetectionTime > DETECTION_THRESHOLD)) {

        console.log(`✨ Local Detection: ${word} (${(score * 100).toFixed(0)}%)`);
        detectedWords.push(word);
        lastDetectionTime = now;

        textOutput.innerText = detectedWords.join(' ');
        wordCount.innerText = `${detectedWords.length} words`;
        textOutput.scrollTop = textOutput.scrollHeight;

        // Visual feedback flash
        textOutput.style.borderColor = 'var(--primary-color)';
        textOutput.style.boxShadow = 'inset 0 2px 20px var(--primary-glow)';
        setTimeout(() => {
            textOutput.style.borderColor = 'rgba(255, 255, 255, 0.03)';
            textOutput.style.boxShadow = 'inset 0 2px 20px rgba(0, 0, 0, 0.5)';
        }, 200);
    }
}

async function startCamera() {
    console.log("📷 Starting camera...");
    if (!gestureRecognizer) {
        alert("AI model is still loading, please wait a moment.");
        return;
    }

    try {
        const constraints = {
            video: {
                width: 640,
                height: 480,
                frameRate: { ideal: 60 }
            }
        };

        streamInstance = await navigator.mediaDevices.getUserMedia(constraints);
        video.srcObject = streamInstance;

        video.onloadedmetadata = () => {
            video.play().then(() => {
                video.style.display = 'block';
                placeholder.style.display = 'none';
                statusBadge.classList.add('online');
                statusText.innerText = 'Online';
                startBtn.innerHTML = '<i class="fas fa-stop"></i> Stop Camera';
                isStreaming = true;
                predictWebcam();
            }).catch(e => {
                console.error("❌ Playback Error:", e);
                alert("Please click 'Start Camera' again to enable video.");
            });
        };
    } catch (err) {
        console.error("❌ Camera Error:", err);
        alert("Could not access camera. Please confirm permissions.");
    }
}

async function predictWebcam() {
    if (!isStreaming || !gestureRecognizer) return;

    let nowInMs = Date.now();
    if (video.currentTime !== lastVideoTime) {
        lastVideoTime = video.currentTime;
        const results = gestureRecognizer.recognizeForVideo(video, nowInMs);

        if (results.gestures.length > 0) {
            const topGesture = results.gestures[0][0];
            const categoryName = topGesture.categoryName;
            const score = topGesture.score;

            if (categoryName !== "None" && categoryName !== "Unknown") {
                const mapping = {
                    "Thumb_Up": "Good Job",
                    "Thumb_Down": "Dislike",
                    "Open_Palm": "Hello",
                    "Closed_Fist": "Yes",
                    "Victory": "Peace",
                    "ILoveYou": "Love",
                    "Pointing_Up": "Up",
                };
                const friendlyName = mapping[categoryName] || categoryName;
                updateTextOutput(friendlyName, score);
            }
        }
    }

    if (isStreaming) {
        window.requestAnimationFrame(predictWebcam);
    }
}

function stopCamera() {
    console.log("🛑 Stopping camera...");
    if (streamInstance) {
        streamInstance.getTracks().forEach(track => track.stop());
    }
    video.pause();
    video.srcObject = null;
    video.style.display = 'none';
    placeholder.style.display = 'flex';
    statusBadge.classList.remove('online');
    statusText.innerText = 'Offline';
    startBtn.innerHTML = '<i class="fas fa-video"></i> Start Camera';
    isStreaming = false;
    lastVideoTime = -1;
}

startBtn.onclick = () => {
    if (isStreaming) stopCamera();
    else startCamera();
};

clearBtn.onclick = () => {
    detectedWords = [];
    textOutput.innerText = '';
    wordCount.innerText = '0 words';
};

copyBtn.onclick = () => {
    const text = textOutput.innerText;
    if (text) {
        navigator.clipboard.writeText(text);
        const originalText = copyBtn.innerHTML;
        copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
        setTimeout(() => {
            copyBtn.innerHTML = originalText;
        }, 2000);
    }
};

saveBtn.onclick = () => {
    const text = textOutput.innerText;
    if (text) {
        const date = new Date().toISOString().slice(0, 10);
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `translated-signs-${date}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }
};
