"""
Events API endpoints
POST /events/push - Push mission events
GET /events/recent - Get recent events
"""

from datetime import datetime
from typing import Optional, Literal, List
import logging

from fastapi import APIRouter, Request, HTTPException
from pydantic import BaseModel, Field

logger = logging.getLogger(__name__)

router = APIRouter()


class MissionEvent(BaseModel):
    """Mission event data"""
    eventType: str = Field(..., description="Type of event")
    description: Optional[str] = Field(default=None, description="Event description")
    severityLevel: Literal["info", "warning", "critical"] = Field(default="info")
    isAlert: bool = Field(default=False, description="Is this an alert")
    autonomyState: Optional[str] = Field(default=None, description="Autonomy state when event occurred")
    missionId: Optional[str] = Field(default=None, description="Associated mission ID")
    latitude: Optional[float] = Field(default=None)
    longitude: Optional[float] = Field(default=None)
    timestamp: Optional[datetime] = Field(default=None)
    
    class Config:
        json_schema_extra = {
            "example": {
                "eventType": "obstacle_detected",
                "description": "Obstacle detected at 15m ahead, initiating avoidance maneuver",
                "severityLevel": "warning",
                "isAlert": True,
                "autonomyState": "avoiding_obstacle"
            }
        }


class EventResponse(BaseModel):
    success: bool
    message: str
    eventId: Optional[str] = None
    timestamp: datetime


# In-memory event store (for demo - use Firebase in production)
events_store: List[dict] = []


@router.post("/push", response_model=EventResponse)
async def push_event(event: MissionEvent, request: Request):
    """
    Push a mission event.
    Stores event and broadcasts to connected WebSocket clients.
    """
    try:
        # Add timestamp if not provided
        if event.timestamp is None:
            event.timestamp = datetime.utcnow()
        
        event_dict = event.model_dump()
        event_id = f"evt_{int(datetime.utcnow().timestamp() * 1000)}"
        event_dict["_id"] = event_id
        
        # Store event (prepend for most recent first)
        events_store.insert(0, event_dict)
        
        # Keep only last 1000 events in memory
        if len(events_store) > 1000:
            events_store.pop()
        
        # Broadcast to WebSocket clients
        await request.app.state.broadcast_update("event", event_dict)
        
        logger.info(f"Event pushed: {event.eventType} - {event.severityLevel}")
        
        return EventResponse(
            success=True,
            message="Event received and broadcasted",
            eventId=event_id,
            timestamp=datetime.utcnow()
        )
        
    except Exception as e:
        logger.error(f"Event push failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/recent")
async def get_recent_events(
    limit: int = 20,
    severity: Optional[str] = None,
    alertsOnly: bool = False
):
    """Get recent mission events"""
    filtered = events_store
    
    if severity:
        filtered = [e for e in filtered if e.get("severityLevel") == severity]
    
    if alertsOnly:
        filtered = [e for e in filtered if e.get("isAlert")]
    
    return {
        "items": filtered[:limit],
        "total": len(filtered),
        "timestamp": datetime.utcnow().isoformat()
    }


@router.get("/alerts")
async def get_active_alerts():
    """Get active alerts (unresolved critical/warning events)"""
    alerts = [e for e in events_store if e.get("isAlert") and e.get("severityLevel") != "info"]
    
    return {
        "items": alerts[:50],
        "count": len(alerts),
        "timestamp": datetime.utcnow().isoformat()
    }
