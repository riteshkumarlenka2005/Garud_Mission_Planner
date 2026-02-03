"""
Mission data models with all stages from master prompt
"""

from datetime import datetime
from typing import Optional, List, Literal
from pydantic import BaseModel, Field


# Mission stages as defined in master prompt
MissionStage = Literal[
    "pre_flight_check",
    "launch",
    "gps_flight",
    "gps_denied_detected",
    "vision_navigation_active",
    "obstacle_interaction",
    "surveillance_capture",
    "payload_delivery",
    "mission_complete",
    "emergency_override",
    "idle"
]


class MissionState(BaseModel):
    """Current mission state"""
    stage: MissionStage = Field(default="idle", description="Current mission stage")
    status: Literal["ready", "active", "paused", "completed", "failed", "emergency"] = Field(
        default="ready", description="Mission status"
    )
    missionId: Optional[str] = Field(default=None, description="Unique mission identifier")
    missionName: Optional[str] = Field(default=None, description="Human-readable mission name")
    startTime: Optional[datetime] = Field(default=None, description="Mission start time")
    elapsedSeconds: int = Field(default=0, ge=0, description="Elapsed time in seconds")
    progress: float = Field(default=0, ge=0, le=100, description="Mission progress percentage")
    
    # Waypoint info
    currentWaypoint: int = Field(default=0, ge=0, description="Current waypoint index")
    totalWaypoints: int = Field(default=0, ge=0, description="Total number of waypoints")
    
    # Location
    targetLatitude: Optional[float] = Field(default=None, description="Target latitude")
    targetLongitude: Optional[float] = Field(default=None, description="Target longitude")
    
    class Config:
        json_schema_extra = {
            "example": {
                "stage": "gps_flight",
                "status": "active",
                "missionId": "mission_001",
                "missionName": "Reconnaissance Alpha",
                "startTime": "2026-01-29T05:00:00Z",
                "elapsedSeconds": 300,
                "progress": 45.5,
                "currentWaypoint": 3,
                "totalWaypoints": 8
            }
        }


class MissionStateUpdate(BaseModel):
    """Request to update mission state"""
    stage: Optional[MissionStage] = None
    status: Optional[Literal["ready", "active", "paused", "completed", "failed", "emergency"]] = None
    missionId: Optional[str] = None
    missionName: Optional[str] = None
    progress: Optional[float] = Field(default=None, ge=0, le=100)
    currentWaypoint: Optional[int] = Field(default=None, ge=0)
    totalWaypoints: Optional[int] = Field(default=None, ge=0)


class Mission(BaseModel):
    """Full mission record"""
    id: str = Field(..., description="Unique mission ID")
    missionName: str = Field(..., description="Mission name")
    missionDateTime: datetime = Field(..., description="Mission date and time")
    durationMinutes: int = Field(default=0, ge=0, description="Mission duration in minutes")
    status: Literal["scheduled", "active", "completed", "failed"] = Field(
        default="scheduled", description="Mission status"
    )
    location: Optional[str] = Field(default=None, description="Mission location description")
    thumbnail: Optional[str] = Field(default=None, description="Thumbnail image URL")
    description: Optional[str] = Field(default=None, description="Mission description")
    
    # Stage timeline
    stageTimeline: List[dict] = Field(default=[], description="Timeline of mission stages")
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "mission_001",
                "missionName": "Reconnaissance Alpha",
                "missionDateTime": "2026-01-29T05:00:00Z",
                "durationMinutes": 45,
                "status": "completed",
                "location": "Zone A-7, Sector 12",
                "stageTimeline": [
                    {"stage": "pre_flight_check", "timestamp": "2026-01-29T05:00:00Z"},
                    {"stage": "launch", "timestamp": "2026-01-29T05:02:00Z"},
                    {"stage": "gps_flight", "timestamp": "2026-01-29T05:05:00Z"}
                ]
            }
        }


class MissionResponse(BaseModel):
    """Response for mission operations"""
    success: bool
    message: str
    missionState: Optional[MissionState] = None
