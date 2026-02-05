from fastapi import FastAPI, WebSocket
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import uvicorn

app = FastAPI()

# Graceful dummy handler for old WebSocket requests (from browser cache)
@app.websocket("/ws")
async def dummy_websocket(websocket: WebSocket):
    await websocket.accept()
    await websocket.close()

# Serving the homepage
@app.get("/")
async def get_index():
    return FileResponse("index.html")

# Mounting static files for app.js, style.css and the AI model
app.mount("/", StaticFiles(directory="."), name="static")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001, log_level="info")
