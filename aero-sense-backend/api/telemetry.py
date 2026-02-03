"""
Telemetry API endpoints
POST /telemetry/update - Ingest telemetry from drone
GET /telemetry/latest - Get latest telemetry data
"""

from datetime import datetime
from typing import Optional
import logging

from fastapi import APIRouter, Request, HTTPException
from models.telemetry import TelemetryData, TelemetryResponse

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/update", response_model=TelemetryResponse)
async def update_telemetry(telemetry: TelemetryData, request: Request):
    """
    Ingest telemetry data from drone.
    Validates data, stores it, and broadcasts to connected WebSocket clients.
    """
    try:
        # Add timestamp if not provided
        if telemetry.timestamp is None:
            telemetry.timestamp = datetime.utcnow()
        
        # Store latest telemetry
        telemetry_dict = telemetry.model_dump()
        request.app.state.latest_telemetry.clear()
        request.app.state.latest_telemetry.update(telemetry_dict)
        
        # Broadcast to WebSocket clients
        await request.app.state.broadcast_update("telemetry", telemetry_dict)
        
        logger.info(f"Telemetry update: alt={telemetry.altitude}m, vel={telemetry.velocity}km/h, bat={telemetry.batteryLevel}%")
        
        return TelemetryResponse(
            success=True,
            message="Telemetry data received and broadcasted",
            timestamp=datetime.utcnow(),
            telemetryId=f"tel_{int(datetime.utcnow().timestamp() * 1000)}"
        )
        
    except Exception as e:
        logger.error(f"Telemetry update failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/latest")
async def get_latest_telemetry(request: Request):
    """Get the most recent telemetry data"""
    telemetry = request.app.state.latest_telemetry
    
    if not telemetry:
        return {
            "available": False,
            "message": "No telemetry data available yet",
            "timestamp": datetime.utcnow().isoformat()
        }
    
    return {
        "available": True,
        "telemetry": telemetry,
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/history")
async def get_telemetry_history(
    limit: int = 100,
    missionId: Optional[str] = None
):
    """
    Get telemetry history.
    Note: In production, this would fetch from Firebase/database.
    Currently returns mock data structure.
    """
    return {
        "items": [],
        "limit": limit,
        "missionId": missionId,
        "message": "History endpoint - connect to Firebase for persistence",
        "timestamp": datetime.utcnow().isoformat()
    }
