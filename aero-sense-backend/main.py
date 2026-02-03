"""
Garud Mission Planner - FastAPI Backend
Real-time mission data gateway for modular tactical drone system
"""

import os
import logging
from contextlib import asynccontextmanager
from datetime import datetime
from typing import List, Set

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Store for active WebSocket connections
active_connections: Set[WebSocket] = set()

# In-memory store for latest data (for demo/mock mode)
latest_telemetry = {}
latest_mission_state = {
    "stage": "idle",
    "status": "ready",
    "startTime": None,
    "missionId": None
}


class ConnectionManager:
    """WebSocket connection manager for broadcasting updates"""
    
    def __init__(self):
        self.active_connections: List[WebSocket] = []
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
        logger.info(f"WebSocket connected. Total: {len(self.active_connections)}")
    
    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        logger.info(f"WebSocket disconnected. Total: {len(self.active_connections)}")
    
    async def broadcast(self, message: dict):
        """Broadcast message to all connected clients"""
        disconnected = []
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except Exception:
                disconnected.append(connection)
        
        for conn in disconnected:
            self.disconnect(conn)


manager = ConnectionManager()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan - startup and shutdown"""
    logger.info("🚀 Garud Mission Planner Backend starting...")
    logger.info("📡 WebSocket endpoint: /ws/live")
    logger.info("📊 API documentation: /docs")
    yield
    logger.info("🛑 Garud Mission Planner Backend shutting down...")


# Create FastAPI app
app = FastAPI(
    title="Garud Mission Planner API",
    description="Real-time mission data gateway for modular tactical drone system",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware - allow frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Import and include routers
from api.telemetry import router as telemetry_router
from api.events import router as events_router
from api.media import router as media_router
from api.mission import router as mission_router

app.include_router(telemetry_router, prefix="/telemetry", tags=["Telemetry"])
app.include_router(events_router, prefix="/events", tags=["Events"])
app.include_router(media_router, prefix="/media", tags=["Media"])
app.include_router(mission_router, prefix="/mission", tags=["Mission"])


# Health check endpoint
@app.get("/", tags=["Health"])
async def health_check():
    return {
        "status": "online",
        "service": "Garud Mission Planner API",
        "version": "1.0.0",
        "timestamp": datetime.utcnow().isoformat()
    }


@app.get("/health", tags=["Health"])
async def health():
    return {
        "status": "healthy",
        "connections": len(manager.active_connections),
        "hasTelemetry": bool(latest_telemetry),
        "missionStage": latest_mission_state.get("stage", "unknown")
    }


# WebSocket endpoint for live mission feed
@app.websocket("/ws/live")
async def websocket_live_feed(websocket: WebSocket):
    """
    WebSocket endpoint for real-time mission data streaming.
    Clients connect here to receive live telemetry, events, and mission updates.
    """
    await manager.connect(websocket)
    
    # Send initial state on connection
    try:
        await websocket.send_json({
            "type": "connection",
            "status": "connected",
            "timestamp": datetime.utcnow().isoformat(),
            "telemetry": latest_telemetry,
            "missionState": latest_mission_state
        })
    except Exception as e:
        logger.error(f"Error sending initial state: {e}")
    
    try:
        while True:
            # Wait for messages from client (heartbeat, commands, etc.)
            data = await websocket.receive_json()
            
            if data.get("type") == "ping":
                await websocket.send_json({
                    "type": "pong",
                    "timestamp": datetime.utcnow().isoformat()
                })
            elif data.get("type") == "subscribe":
                await websocket.send_json({
                    "type": "subscribed",
                    "channels": data.get("channels", ["telemetry", "events"]),
                    "timestamp": datetime.utcnow().isoformat()
                })
                
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(websocket)


# Utility function to broadcast updates (used by API endpoints)
async def broadcast_update(update_type: str, data: dict):
    """Broadcast an update to all connected WebSocket clients"""
    message = {
        "type": update_type,
        "data": data,
        "timestamp": datetime.utcnow().isoformat()
    }
    await manager.broadcast(message)


# Store references for use in other modules
app.state.manager = manager
app.state.latest_telemetry = latest_telemetry
app.state.latest_mission_state = latest_mission_state
app.state.broadcast_update = broadcast_update


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
